"use client";

import Link from "next/link";
import { LearnShell } from "@/components/learn/LearnShell";
import { useLmsT } from "@/lib/i18n/lms/use-lms-t";
import { CONSOLE_AREAS, EXAMPLE_QUALITY, INTEGRITY_SAFEGUARDS, securityPosture } from "@/lib/lms/security-overview";

/**
 * LMS Phase 1 security, assessment integrity and coach/admin console: read-only preview.
 * Shows the security headers this deployment sends, the assessment safeguards, and where
 * the admin console, coach tools and organisation results live. No learner data is read.
 */
export default function SecurityPreviewPage() {
  const { t } = useLmsT();
  const posture = securityPosture();
  const mode = posture.cspMode;

  return (
    <LearnShell
      title={t("Security, assessment integrity & console")}
      subtitle={t("How Super-Cube® Learn protects pages and assessment results, and where coaches and admins manage learners.")}
    >
      <div className="space-y-4" data-testid="security-preview">
        <section className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950" role="note">
          <p className="font-semibold">{t("Read-only preview")}</p>
          <p className="mt-1">{t("This page changes nothing and reads no learner data. The admin console, coach tools and organisation results keep their existing sign-in and role checks.")}</p>
        </section>

        <section className="learn-card" aria-labelledby="sec-csp">
          <h2 id="sec-csp" className="learn-card-title">{t("Content Security Policy")}</h2>
          <p className="mt-1 text-sm">
            {t("Configured status:")}{" "}
            <strong data-testid="csp-mode">{mode === "enforce" ? t("Enforced") : t("Report only")}</strong>
          </p>
          <p className="learn-meta mt-0.5">{t("The policy allows the scripts, styles, fonts, images and connections the site uses, and blocks content from hosts that are not listed.")}</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-[0.8125rem]">
              <tbody>
                {posture.directives.map((d) => (
                  <tr key={d.name} className="border-t border-line align-top">
                    <th scope="row" className="py-1.5 pe-3 text-start font-mono font-medium text-ink whitespace-nowrap" dir="ltr">{d.name}</th>
                    <td className="py-1.5 break-all font-mono text-slate" dir="ltr">{d.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="learn-body mt-3 list-disc space-y-1 ps-5">
            <li>{t("Violations are reported to the site and logged, so a blocked resource is noticed quickly.")}</li>
            <li>{t("New in this preview: pages ask browsers to keep this site's windows separate from other sites, while payment and sign-in popups still work.")}</li>
          </ul>
        </section>

        <section className="learn-card" aria-labelledby="sec-int">
          <h2 id="sec-int" className="learn-card-title">{t("Assessment integrity safeguards")}</h2>
          <ul className="mt-3 space-y-2" data-testid="integrity-safeguards">
            {INTEGRITY_SAFEGUARDS.map((s) => (
              <li key={s.title} className="rounded-xl border border-line px-3 py-2">
                <p className="text-sm font-semibold text-ink">
                  {t(s.title)}{" "}
                  <span className={`ms-1 rounded-full px-2 py-0.5 text-[0.7rem] font-semibold ${s.status === "new" ? "bg-emerald-100 text-emerald-900" : "bg-surface text-slate"}`}>
                    {s.status === "new" ? t("New in this preview") : t("Already live")}
                  </span>
                </p>
                <p className="learn-meta mt-0.5">{t(s.detail)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="learn-card" aria-labelledby="sec-console">
          <h2 id="sec-console" className="learn-card-title">{t("Coach and admin console")}</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2" data-testid="console-areas">
            {CONSOLE_AREAS.map((c) => (
              <div key={c.area} className="rounded-xl border border-line p-3">
                <p className="text-sm font-semibold text-ink">{t(c.area)}</p>
                <p className="learn-meta">{t("Who can open it:")} {t(c.who)}</p>
                <p className="learn-body mt-1">{t(c.detail)}</p>
                <Link href={c.where} className="mt-2 inline-block text-sm font-semibold text-ink underline underline-offset-2">
                  {t("Open")} <span dir="ltr">{c.where}</span>
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="learn-card" aria-labelledby="sec-quality">
          <h2 id="sec-quality" className="learn-card-title">{t("Assessment quality at a glance")}</h2>
          <p className="mt-1 inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-950">{t("Example data for preview")}</p>
          <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5" data-testid="quality-example">
            {EXAMPLE_QUALITY.map((q) => (
              <div key={q.label} className="rounded-xl border border-line p-3">
                <dt className="learn-meta">{t(q.label)}</dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums text-ink">{q.value}</dd>
              </div>
            ))}
          </dl>
          <p className="learn-meta mt-2">{t("Real figures are in the admin console under Assessment quality.")}</p>
        </section>
      </div>
    </LearnShell>
  );
}
