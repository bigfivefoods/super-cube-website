"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { LearnShell } from "@/components/learn/LearnShell";
import { useLmsT } from "@/lib/i18n/lms/use-lms-t";
import {
  EXAMPLE_COHORTS,
  MIN_GROUP,
  analyticsCsv,
  analyticsXapi,
  combineCohorts,
  faceRows,
  funnelRows,
  overallRow,
  type AnalyticsRow,
} from "@/lib/lms/preview-analytics";

/**
 * Organisation & cohort analytics dashboard: preview with clearly labelled example data.
 * The live organisation dashboard (/learn/org/results) stays behind sign-in and the org-admin role.
 */

const f1 = (v: number | undefined | null) => (v != null && Number.isFinite(v) ? v.toFixed(1) : "–");
const signed = (v: number | undefined | null, suffix = "") =>
  v != null && Number.isFinite(v) ? `${v > 0 ? "+" : ""}${v.toFixed(1)}${suffix}` : "–";

function save(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AnalyticsPreviewPage() {
  const { t, L, fill } = useLmsT();
  const [choice, setChoice] = useState("all");

  const cohort = useMemo(
    () => EXAMPLE_COHORTS.find((c) => c.id === choice) ?? combineCohorts(EXAMPLE_COHORTS),
    [choice],
  );
  const faces = faceRows(cohort);
  const overall = overallRow(cohort);
  const steps = funnelRows(cohort);
  const label = t(cohort.name);
  const slug = cohort.id.replace(/[^a-z0-9-]/g, "");

  return (
    <LearnShell title={t("Organisation & cohort analytics")} subtitle={t("Before and after by Super-Cube® face, completion funnels and exports for organisations and schools.")}>
      <div className="space-y-4" data-testid="analytics-preview">
        <section
          className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          role="note"
          data-testid="example-data-banner"
        >
          <p className="font-semibold">{t("Example data for preview")}</p>
          <p className="mt-1">
            {t("Every number on this page is made up to show how the dashboard looks. It is not from any real organisation, school or learner.")}
          </p>
          <p className="mt-1">
            {t("Your organisation's real results stay on the organisation results page, which needs an organisation admin to sign in.")}{" "}
            <Link href={L("/learn/org/results")} className="font-semibold underline underline-offset-2">
              {t("Organisation results")}
            </Link>
          </p>
        </section>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <label className="block">
            <span className="learn-eyebrow">{t("Cohort")}</span>
            <select
              value={choice}
              onChange={(e) => setChoice(e.target.value)}
              className="mt-1 block min-h-11 rounded-full border border-line-strong bg-elevated px-4 text-sm font-semibold text-ink"
              data-testid="analytics-cohort"
            >
              <option value="all">{t("All example cohorts")}</option>
              {EXAMPLE_COHORTS.map((c) => (
                <option key={c.id} value={c.id}>
                  {t(c.name)}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="learn-btn learn-btn-primary"
              data-testid="analytics-csv"
              onClick={() => save(`super-cube-analytics-${slug}-example.csv`, analyticsCsv(cohort, label), "text/csv;charset=utf-8")}
            >
              {t("Download CSV")}
            </button>
            <button
              type="button"
              className="learn-btn learn-btn-ghost"
              data-testid="analytics-xapi"
              onClick={() =>
                save(
                  `super-cube-analytics-${slug}-example-xapi.json`,
                  JSON.stringify(analyticsXapi(cohort, label), null, 2),
                  "application/json",
                )
              }
            >
              {t("Download xAPI")}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Kpi label={t("Learners joined")} value={String(cohort.funnel.joined)} />
          <Kpi
            label={t("Overall change")}
            value={overall.hidden ? "–" : signed(overall.pct, "%")}
            hint={overall.hidden ? undefined : `${f1(overall.before)} → ${f1(overall.after)}`}
          />
          <Kpi
            label={t("Completion rate")}
            value={`${steps.find((s) => s.key === "completed")?.pct ?? 0}%`}
            hint={`${cohort.funnel.completed} / ${cohort.funnel.joined}`}
          />
          <Kpi
            label={t("Certificates")}
            value={String(cohort.funnel.certified)}
            hint={`${steps.find((s) => s.key === "certified")?.pct ?? 0}%`}
          />
        </div>

        <section className="learn-card" aria-labelledby="an-faces">
          <h2 id="an-faces" className="learn-card-title">{t("Before and after, by Super-Cube® face")}</h2>
          <p className="learn-meta mt-0.5">
            {t("Baseline and after-test averages (0–100) for learners who took both. Change is shown in points and as a percentage of the baseline.")}
          </p>
          <ul className="mt-4 space-y-4" data-testid="analytics-faces">
            {[...faces, overall].map((r) => (
              <FaceRowView key={r.id} r={r} />
            ))}
          </ul>
          <p className="learn-meta mt-3">{fill("Groups smaller than {k} learners stay hidden to protect privacy.", { k: MIN_GROUP })}</p>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="learn-card" aria-labelledby="an-funnel">
            <h2 id="an-funnel" className="learn-card-title">{t("Cohort completion funnel")}</h2>
            <p className="learn-meta mt-0.5">{t("Share of learners who joined.")}</p>
            <ol className="mt-3 space-y-2" data-testid="analytics-funnel">
              {steps.map((s) => (
                <li key={s.key}>
                  <div className="flex items-baseline justify-between gap-2 text-[0.8125rem]">
                    <span className="text-ink">{t(s.label)}</span>
                    <span className="tabular-nums text-slate">
                      {s.count} · {s.pct}%
                    </span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-surface" aria-hidden>
                    <div className="h-2 rounded-full bg-ink" style={{ width: `${s.pct}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="learn-card" aria-labelledby="an-compare">
            <h2 id="an-compare" className="learn-card-title">{t("Compare cohorts")}</h2>
            <p className="learn-meta mt-0.5">{t("Overall change and completion for each cohort.")}</p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-start text-[0.8125rem]" data-testid="analytics-compare">
                <thead>
                  <tr className="text-slate">
                    <th scope="col" className="py-1 pe-2 text-start font-semibold">{t("Cohort")}</th>
                    <th scope="col" className="py-1 pe-2 text-end font-semibold">{t("Learners joined")}</th>
                    <th scope="col" className="py-1 pe-2 text-end font-semibold">{t("Overall change")}</th>
                    <th scope="col" className="py-1 text-end font-semibold">{t("Completion rate")}</th>
                  </tr>
                </thead>
                <tbody>
                  {EXAMPLE_COHORTS.map((c) => {
                    const o = overallRow(c);
                    const done = funnelRows(c).find((s) => s.key === "completed");
                    return (
                      <tr key={c.id} className="border-t border-line">
                        <th scope="row" className="py-2 pe-2 text-start font-medium text-ink">{t(c.name)}</th>
                        <td className="py-2 pe-2 text-end tabular-nums">{c.funnel.joined}</td>
                        <td className="py-2 pe-2 text-end tabular-nums">{o.hidden ? "–" : signed(o.pct, "%")}</td>
                        <td className="py-2 text-end tabular-nums">{done?.pct ?? 0}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <section className="learn-card" aria-labelledby="an-export">
          <h2 id="an-export" className="learn-card-title">{t("Exports for organisations and schools")}</h2>
          <ul className="learn-body mt-2 list-disc space-y-1 ps-5">
            <li>{t("CSV: one line per face plus the completion funnel, ready for Excel or Google Sheets.")}</li>
            <li>{t("xAPI: aggregate statements a corporate or school learning record store can import.")}</li>
            <li>{t("Exports hold group averages only, never a learner's name or individual answers.")}</li>
          </ul>
        </section>
      </div>
    </LearnShell>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="learn-card">
      <p className="learn-eyebrow">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-ink">{value}</p>
      {hint && <p className="learn-meta mt-0.5">{hint}</p>}
    </div>
  );
}

function FaceRowView({ r }: { r: AnalyticsRow }) {
  const { t } = useLmsT();
  const icon = r.id !== "overall";
  return (
    <li>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="flex items-center gap-2 font-semibold text-ink">
          {icon ? (
            <Image src={`/images/constructs/${r.id}-icon.png`} alt="" width={24} height={24} className="h-6 w-6" />
          ) : (
            <span className="inline-block h-6 w-6 rounded-full bg-ink" aria-hidden />
          )}
          {t(r.name)}
        </span>
        <span className="tabular-nums text-slate">
          {r.hidden ? t("Hidden") : `${f1(r.before)} → ${f1(r.after)} · ${signed(r.points)} · ${signed(r.pct, "%")}`}
        </span>
      </div>
      {!r.hidden && (
        <div className="relative mt-1.5 h-2.5 rounded-full bg-surface" aria-hidden>
          <div className="h-2.5 rounded-full" style={{ width: `${r.after}%`, backgroundColor: r.color }} />
          <span className="absolute top-[-3px] h-4 w-0.5 bg-ink" style={{ insetInlineStart: `${r.before}%` }} />
        </div>
      )}
    </li>
  );
}
