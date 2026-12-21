"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { LearnShell } from "@/components/learn/LearnShell";
import { useLmsT } from "@/lib/i18n/lms/use-lms-t";
import { constructs } from "@/lib/content";
import {
  EXAMPLE_CHECKINS,
  EXAMPLE_SCHEDULED_COHORTS,
  EXAMPLE_THREADS,
  buildPacing,
  sessionDate,
} from "@/lib/lms/preview-cohort-plan";

/**
 * Cohort scheduling & manager / 360 check-ins: preview with clearly labelled example data.
 * The live cohort pages (/learn/cohorts) stay behind sign-in and cohort membership.
 */

const INTL: Record<string, string> = { en: "en-ZA", fr: "fr-FR", ar: "ar", pt: "pt-PT", sw: "sw", zu: "zu-ZA", af: "af-ZA" };

export default function CohortSchedulePreviewPage() {
  const { t, L, locale } = useLmsT();
  const [id, setId] = useState(EXAMPLE_SCHEDULED_COHORTS[0].id);
  const cohort = EXAMPLE_SCHEDULED_COHORTS.find((c) => c.id === id) ?? EXAMPLE_SCHEDULED_COHORTS[0];
  const weeks = useMemo(() => buildPacing(cohort.startOn), [cohort.startOn]);
  const fmt = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(INTL[locale] ?? "en-ZA", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const checkinLabel = { self: t("Self-report"), manager: t("Manager"), peer: t("Peers (360)") } as const;

  return (
    <LearnShell
      title={t("Cohort scheduling & check-ins")}
      subtitle={t("Scheduled start dates, a 12-week pacing calendar, facilitator live sessions, peer discussions and manager / 360 check-ins.")}
    >
      <div className="space-y-4" data-testid="cohort-schedule-preview">
        <section className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950" role="note" data-testid="example-data-banner">
          <p className="font-semibold">{t("Example data for preview")}</p>
          <p className="mt-1">{t("The cohorts, dates, sessions, discussion posts and ratings on this page are made up to show how scheduling and check-ins look.")}</p>
          <p className="mt-1">
            {t("Real live cohorts stay on the Live cohorts page, which needs members, facilitators or organisation admins to sign in.")}{" "}
            <Link href={L("/learn/cohorts")} className="font-semibold underline underline-offset-2">{t("Live cohorts")}</Link>
          </p>
        </section>

        <section className="learn-card" aria-labelledby="cs-starts">
          <h2 id="cs-starts" className="learn-card-title">{t("Scheduled cohort start dates")}</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-3" data-testid="cohort-starts">
            {EXAMPLE_SCHEDULED_COHORTS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setId(c.id)}
                aria-pressed={c.id === cohort.id}
                className={`rounded-2xl border p-3 text-start ${c.id === cohort.id ? "border-ink bg-surface" : "border-line bg-elevated"}`}
              >
                <span className="block text-sm font-semibold text-ink">{t(c.name)}</span>
                <span className="learn-meta mt-1 block">{t("Starts")} {fmt(c.startOn)}</span>
                <span className="learn-meta block">{c.learners} {t("learners")} · {c.timeZone}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="learn-card" aria-labelledby="cs-pace">
          <h2 id="cs-pace" className="learn-card-title">{t("12-week pacing calendar")}</h2>
          <p className="learn-meta mt-0.5">{t(cohort.name)} · {t("Starts")} {fmt(cohort.startOn)} · {t(cohort.facilitator)}</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-[0.8125rem]" data-testid="pacing-calendar">
              <thead>
                <tr className="text-slate">
                  <th scope="col" className="py-1 pe-2 text-start font-semibold">{t("Week")}</th>
                  <th scope="col" className="py-1 pe-2 text-start font-semibold">{t("Week starting")}</th>
                  <th scope="col" className="py-1 pe-2 text-start font-semibold">{t("Focus")}</th>
                  <th scope="col" className="py-1 pe-2 text-start font-semibold">{t("Live session")}</th>
                  <th scope="col" className="py-1 text-start font-semibold">{t("Check-ins")}</th>
                </tr>
              </thead>
              <tbody>
                {weeks.map((w) => {
                  const sd = sessionDate(w);
                  return (
                    <tr key={w.week} className="border-t border-line align-top">
                      <td className="py-2 pe-2 tabular-nums">{w.week}</td>
                      <td className="py-2 pe-2 whitespace-nowrap">{fmt(w.startsOn)}</td>
                      <td className="py-2 pe-2">
                        <span className="flex items-center gap-1.5">
                          {w.faceId && <Image src={`/images/constructs/${w.faceId}-icon.png`} alt="" width={18} height={18} className="h-[18px] w-[18px]" />}
                          <span><span className="font-medium text-ink">{t(w.faceName)}</span> · {t(w.focus)}</span>
                        </span>
                      </td>
                      <td className="py-2 pe-2">{w.liveSession && sd ? `${t(w.liveSession.title)} · ${fmt(sd)} ${w.liveSession.time}` : "–"}</td>
                      <td className="py-2">{w.checkins.length ? w.checkins.map((k) => checkinLabel[k]).join(", ") : "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="learn-card" aria-labelledby="cs-live">
            <h2 id="cs-live" className="learn-card-title">{t("Facilitator live sessions")}</h2>
            <p className="learn-meta mt-0.5">{t("Each live session has a date, a time in the cohort's time zone and a join link added by the facilitator.")}</p>
            <ul className="mt-3 space-y-2" data-testid="live-sessions">
              {weeks.filter((w) => w.liveSession).map((w) => (
                <li key={w.week} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2 text-sm">
                  <span>
                    <span className="font-medium text-ink">{t(w.liveSession!.title)}</span>
                    <span className="learn-meta block">{fmt(sessionDate(w)!)} · {w.liveSession!.time} · {cohort.timeZone}</span>
                  </span>
                  <span className="rounded-full border border-line px-3 py-1 text-xs text-slate">{t("Join link (example)")}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="learn-card" aria-labelledby="cs-disc">
            <h2 id="cs-disc" className="learn-card-title">{t("Peer discussion prompts")}</h2>
            <p className="learn-meta mt-0.5">{t("Each cohort has its own discussion threads. Facilitators can lock or hide posts.")}</p>
            <div className="mt-3 space-y-3" data-testid="discussion-threads">
              {EXAMPLE_THREADS.map((th) => (
                <div key={th.prompt} className="rounded-xl border border-line p-3">
                  <p className="text-sm font-semibold text-ink">{t(th.prompt)}</p>
                  <ul className="mt-2 space-y-1.5">
                    {th.posts.map((p) => (
                      <li key={p.author} className="text-[0.8125rem]">
                        <span className="font-medium text-ink">{t(p.author)}</span>: <span className="text-slate">{t(p.body)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="learn-card" aria-labelledby="cs-360">
          <h2 id="cs-360" className="learn-card-title">{t("Self-report next to manager and 360 check-ins")}</h2>
          <p className="learn-meta mt-0.5">
            {t("Learners rate themselves. Managers and peers rate the same six faces. Peer ratings are shown only once at least 3 peers have answered.")}
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-[0.8125rem]" data-testid="checkin-comparison">
              <thead>
                <tr className="text-slate">
                  <th scope="col" className="py-1 pe-2 text-start font-semibold">{t("Super-Cube® face")}</th>
                  <th scope="col" className="py-1 pe-2 text-end font-semibold">{t("Self-report")}</th>
                  <th scope="col" className="py-1 pe-2 text-end font-semibold">{t("Manager")}</th>
                  <th scope="col" className="py-1 pe-2 text-end font-semibold">{t("Peers (360)")}</th>
                  <th scope="col" className="py-1 text-end font-semibold">{t("Gap (others − self)")}</th>
                </tr>
              </thead>
              <tbody>
                {constructs.map((c) => {
                  const r = EXAMPLE_CHECKINS[c.id];
                  const others = (r.manager + r.peers) / 2;
                  const gap = Math.round((others - r.self) * 10) / 10;
                  return (
                    <tr key={c.id} className="border-t border-line">
                      <th scope="row" className="py-2 pe-2 text-start font-medium text-ink">
                        <span className="flex items-center gap-1.5">
                          <Image src={`/images/constructs/${c.id}-icon.png`} alt="" width={20} height={20} className="h-5 w-5" />
                          {t(c.name)}
                        </span>
                      </th>
                      <td className="py-2 pe-2 text-end tabular-nums">{r.self}</td>
                      <td className="py-2 pe-2 text-end tabular-nums">{r.manager}</td>
                      <td className="py-2 pe-2 text-end tabular-nums">{r.peers}</td>
                      <td className="py-2 text-end tabular-nums">{gap > 0 ? `+${gap}` : gap}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </LearnShell>
  );
}
