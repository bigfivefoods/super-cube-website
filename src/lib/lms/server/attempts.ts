import type { SupabaseClient } from "@supabase/supabase-js";
import { constructs } from "@/lib/content";
import type { AssessmentItem } from "@/lib/lms/assessment-items";
import { buildInstrumentItems, honestyItem, type InstrumentVersion } from "@/lib/lms/instruments";
import { attentionItem, itemOrder, qualityFlags, type QualityFlag } from "@/lib/lms/integrity";
import { scoreAttempt } from "@/lib/lms/scoring";
import { isLocale, type Locale } from "@/lib/i18n/config";
import type { ProgrammeId } from "@/lib/programmes";

export type AttemptMetaInput = {
  seed?: unknown;
  durationMs?: unknown;
  attention?: unknown;
  /** v2 only: the honesty (validity) answer, 1..5 */
  honesty?: unknown;
  /** Requested instrument version; the route decides which version is allowed */
  instrument?: unknown;
  /** Language of the questionnaire the learner was reading. Stored in meta; scoring ignores it. */
  locale?: unknown;
};

export type ParsedAttempt = {
  items: AssessmentItem[];
  responses: Record<string, number>;
  attentionValue: number | null;
  honestyValue: number | null;
  version: InstrumentVersion;
  seed: number | null;
  durationMs: number | null;
  flags: QualityFlag[];
  locale: Locale | null;
};

/** Validate answers (every item answered in range, no extras needed) and work out quality flags. */
export function parseAttempt(
  programmeId: ProgrammeId,
  rawResponses: unknown,
  meta: AttemptMetaInput = {},
  version: InstrumentVersion = "v1",
): { ok: true; value: ParsedAttempt } | { ok: false; error: string; itemId?: string } {
  const items = buildInstrumentItems(programmeId, version);
  const raw = rawResponses && typeof rawResponses === "object" ? (rawResponses as Record<string, unknown>) : {};
  const responses: Record<string, number> = {};
  for (const item of items) {
    const v = Number(raw[item.id]);
    const max = item.itemType === "sjt" ? (item.options?.length ?? 0) : 5;
    if (!Number.isInteger(v) || v < 1 || v > max) {
      return {
        ok: false,
        error: item.itemType === "sjt" ? "Every situation needs one chosen response" : "Every item needs an answer from 1 to 5",
        itemId: item.id,
      };
    }
    responses[item.id] = v;
  }
  const att = attentionItem(programmeId, version);
  const attRaw = meta.attention ?? raw[att.id];
  const attNum = Number(attRaw);
  const attentionValue = attRaw == null || attRaw === "" ? null : Number.isInteger(attNum) && attNum >= 1 && attNum <= 5 ? attNum : null;
  let honestyValue: number | null = null;
  if (version === "v2") {
    const hRaw = meta.honesty ?? raw[honestyItem(programmeId).id];
    const hNum = Number(hRaw);
    honestyValue = hRaw == null || hRaw === "" ? null : Number.isInteger(hNum) && hNum >= 1 && hNum <= 5 ? hNum : null;
  }
  const localeRaw = typeof meta.locale === "string" ? meta.locale : null;
  const locale = isLocale(localeRaw) ? localeRaw : null;
  const seedNum = Number(meta.seed);
  const seed = Number.isInteger(seedNum) && seedNum >= 0 && seedNum < 2 ** 31 ? seedNum : null;
  const durNum = Number(meta.durationMs);
  const durationMs = Number.isFinite(durNum) && durNum > 0 && durNum < 30 * 86_400_000 ? Math.round(durNum) : null;
  const likertItems = items.filter((i) => i.itemType !== "sjt");
  const flags = qualityFlags({
    // straight-lining is about the rating scale, so SJT choices are left out
    scoredValues: likertItems.map((i) => responses[i.id]),
    attentionValue,
    durationMs,
    honestyValue,
  });
  // "too fast" counts every answer shown, including SJTs
  if (version === "v2" && durationMs != null && !flags.includes("too_fast")) {
    const n = items.length + (attentionValue == null ? 0 : 1);
    if (durationMs < n * 1500) flags.push("too_fast");
  }
  return { ok: true, value: { items, responses, attentionValue, honestyValue, version, seed, durationMs, flags, locale } };
}

/**
 * Insert an attempt (scored here, never in the browser) plus one row per item
 * answer. Returns the stored attempt, or a duplicate/unique error for locked phases.
 */
export async function recordAttempt(
  admin: SupabaseClient,
  opts: {
    userId: string;
    programmeId: ProgrammeId;
    phase: "pre" | "mid" | "post";
    parsed: ParsedAttempt;
    source: "live" | "claimed_device";
    createdAt?: string;
    /** Server-side timing check (attempt-timing.ts), stored in meta */
    timing?: { status: string; serverElapsedMs: number | null; serverTooFast: boolean };
  },
) {
  const { items, responses, attentionValue, honestyValue, version, seed, durationMs, flags, locale } = opts.parsed;
  const result = scoreAttempt(items, responses);
  const instrumentId = items[0]?.instrumentId ?? `super_cube_${opts.programmeId}_v1`;
  const att = attentionItem(opts.programmeId, version);
  const faceIds = constructs.map((c) => c.id);
  const order = seed != null ? itemOrder(items, faceIds, seed, att) : items.map((i) => i.id);
  const meta = {
    source: opts.source,
    seed,
    duration_ms: durationMs,
    attention: attentionValue,
    item_order: order,
    ...(opts.timing
      ? {
          timing_check: opts.timing.status,
          server_elapsed_ms: opts.timing.serverElapsedMs,
          server_too_fast: opts.timing.serverTooFast,
        }
      : {}),
    ...(version === "v2" ? { instrument_version: "v2", honesty: honestyValue } : {}),
    ...(locale ? { locale } : {}),
  };
  const insert: Record<string, unknown> = {
    user_id: opts.userId,
    programme_id: opts.programmeId,
    instrument_id: instrumentId,
    phase: opts.phase,
    responses,
    construct_scores: result.constructScores,
    overall: result.overall,
    flags,
    meta,
  };
  if (opts.createdAt) insert.created_at = opts.createdAt;

  const { data, error } = await admin
    .from("lms_attempts")
    .insert(insert)
    .select("id, phase, programme_id, construct_scores, overall, responses, flags, created_at")
    .single();
  if (error || !data) return { ok: false as const, error: error?.message ?? "insert failed" };

  const pos = new Map(order.map((id, i) => [id, i + 1]));
  type ItemRow = {
    attempt_id: string; user_id: string; programme_id: string; instrument_id: string; phase: string;
    item_id: string; construct_id: string; value: number; position: number | null;
  };
  const rows: ItemRow[] = items.map((i) => ({
    attempt_id: data.id,
    user_id: opts.userId,
    programme_id: opts.programmeId,
    instrument_id: instrumentId,
    phase: opts.phase,
    item_id: i.id,
    construct_id: i.constructId,
    value: responses[i.id],
    position: pos.get(i.id) ?? null,
  }));
  if (attentionValue != null) {
    rows.push({
      attempt_id: data.id,
      user_id: opts.userId,
      programme_id: opts.programmeId,
      instrument_id: instrumentId,
      phase: opts.phase,
      item_id: att.id,
      construct_id: "attention",
      value: attentionValue,
      position: pos.get(att.id) ?? null,
    });
  }
  if (version === "v2" && honestyValue != null) {
    rows.push({
      attempt_id: data.id,
      user_id: opts.userId,
      programme_id: opts.programmeId,
      instrument_id: instrumentId,
      phase: opts.phase,
      item_id: honestyItem(opts.programmeId).id,
      construct_id: "honesty",
      value: honestyValue,
      position: null,
    });
  }
  const { error: itemErr } = await admin.from("lms_item_responses").insert(rows);
  if (itemErr) console.error("[lms] item responses insert failed", itemErr.message);

  return {
    ok: true as const,
    attempt: {
      id: data.id as string,
      phase: data.phase as "pre" | "mid" | "post",
      programmeId: data.programme_id as ProgrammeId,
      overall: Number(data.overall),
      constructScores: data.construct_scores,
      responses: data.responses as Record<string, number>,
      flags: (data.flags ?? []) as string[],
      completedAt: data.created_at as string,
    },
  };
}
