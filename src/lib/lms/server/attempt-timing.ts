/**
 * Server-side timing for assessments (assessment integrity).
 *
 * The browser reports how long an attempt took (meta.durationMs), but a browser
 * value can be edited. When a signed-in learner opens an assessment, the server
 * issues a short signed start ticket (GET /api/lms/attempts/start). On submit the
 * server checks the ticket and measures the elapsed time on its own clock.
 *
 * Rules (never reject an attempt, only record and flag, as with the other
 * quality flags):
 *  - If the server's elapsed time is under 1.5 s per statement, add "too_fast",
 *    unless the device reports a longer time that began before the ticket was
 *    issued (a resumed draft), in which case record "resumed".
 *  - A missing, altered, expired or mismatched ticket is recorded, not rejected.
 * The ticket is bound to the learner, phase and programme and signed with a
 * server-only secret. Nothing is stored in the database for it.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { MIN_MS_PER_ITEM } from "@/lib/lms/integrity";

export const TICKET_MAX_AGE_MS = 7 * 86_400_000;
const RESUME_SLACK_MS = 120_000;

export type TimingStatus = "verified" | "resumed" | "missing" | "invalid" | "expired" | "mismatch" | "not_configured";

export type TimingCheck = {
  status: TimingStatus;
  serverElapsedMs: number | null;
  serverTooFast: boolean;
};

function key(): string | null {
  const base = process.env.NEWSLETTER_SESSION_SECRET?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!base) return null;
  return createHash("sha256").update(`super-cube-attempt-timing:${base}`).digest("hex");
}

function mac(k: string, payload: string): string {
  return createHmac("sha256", k).update(payload).digest("base64url");
}

type Claims = { u: string; p: string; g: string; t: number };

export function issueStartTicket(userId: string, phase: string, programmeId: string, now = Date.now()): string | null {
  const k = key();
  if (!k) return null;
  const payload = Buffer.from(JSON.stringify({ u: userId, p: phase, g: programmeId, t: now } satisfies Claims)).toString("base64url");
  return `${payload}.${mac(k, payload)}`;
}

export function checkStartTicket(
  ticket: unknown,
  expect: { userId: string; phase: string; programmeId: string; clientDurationMs: number | null; items: number },
  now = Date.now(),
): TimingCheck {
  const none = (status: TimingStatus): TimingCheck => ({ status, serverElapsedMs: null, serverTooFast: false });
  if (ticket == null || ticket === "") return none("missing");
  const k = key();
  if (!k) return none("not_configured");
  if (typeof ticket !== "string" || ticket.length > 600) return none("invalid");
  const [payload, sig, extra] = ticket.split(".");
  if (!payload || !sig || extra !== undefined) return none("invalid");
  const want = Buffer.from(mac(k, payload));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return none("invalid");
  let c: Claims;
  try {
    c = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Claims;
  } catch {
    return none("invalid");
  }
  if (c.u !== expect.userId || c.p !== expect.phase || c.g !== expect.programmeId || !Number.isFinite(c.t)) return none("mismatch");
  const elapsed = now - c.t;
  if (elapsed < 0 || elapsed > TICKET_MAX_AGE_MS) return none("expired");
  const min = Math.max(1, expect.items) * MIN_MS_PER_ITEM;
  if (elapsed >= min) return { status: "verified", serverElapsedMs: elapsed, serverTooFast: false };
  // Fast on the server clock. If the device says the attempt began well before the
  // ticket (resumed draft with a new ticket), don't flag on timing.
  const resumed = expect.clientDurationMs != null && expect.clientDurationMs > elapsed + RESUME_SLACK_MS;
  return resumed
    ? { status: "resumed", serverElapsedMs: elapsed, serverTooFast: false }
    : { status: "verified", serverElapsedMs: elapsed, serverTooFast: true };
}
