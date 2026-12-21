/**
 * LMS Phase 1 security, assessment integrity and coach/admin console overview.
 * Read-only facts for the preview at /learn/preview/security. Server only.
 */
import { buildCsp, cspMode } from "@/lib/csp";

export function securityPosture() {
  const csp = buildCsp();
  const directive = (name: string) =>
    csp
      .split(";")
      .map((d) => d.trim())
      .find((d) => d.startsWith(name + " ") || d === name) ?? "";
  return {
    cspMode: cspMode(),
    directives: [
      "default-src",
      "script-src",
      "style-src",
      "img-src",
      "font-src",
      "connect-src",
      "frame-src",
      "frame-ancestors",
      "object-src",
      "base-uri",
      "form-action",
    ].map((name) => ({ name, value: directive(name).slice(name.length).trim() || "(set)" })),
  };
}

export const INTEGRITY_SAFEGUARDS: { title: string; detail: string; status: "live" | "new" }[] = [
  { title: "Server-side scoring", detail: "Answers are scored on the server, never in the browser.", status: "live" },
  { title: "Baseline locked after the first attempt", detail: "A baseline can be taken once per programme; a signed-out baseline is claimed once on sign-in.", status: "live" },
  { title: "Randomised item order", detail: "Statements are shuffled within each face with a seed saved per attempt.", status: "live" },
  { title: "Attention check and straight-lining check", detail: "One instructed item, and a flag when nearly every answer is the same. Flagged attempts are never rejected.", status: "live" },
  { title: "Answer validation", detail: "Every statement must be answered with a value in range, or the server refuses the attempt.", status: "live" },
  { title: "Rate limits", detail: "Assessment submissions and claims are limited per account.", status: "live" },
  { title: "Item-level answers stored", detail: "One unchangeable row per answer, for reliability checks in the admin console.", status: "live" },
  { title: "Server-timed attempts", detail: "A signed start ticket lets the server time each attempt on its own clock, so an edited device time cannot hide a rushed attempt. Attempts are flagged, never rejected.", status: "new" },
];

export const CONSOLE_AREAS: { area: string; who: string; where: string; detail: string }[] = [
  { area: "Admin console", who: "Super-Cube® admin only", where: "/admin", detail: "Overview, learners, cohorts and seats, invites, consents, certificates, assessment quality, audit log and enquiries." },
  { area: "Coach tools", who: "Coaches", where: "/learn/coach", detail: "Cohort roster and progress, per-face before and after with confidence intervals, completion funnel, CSV and PDF pack." },
  { area: "Organisation results", who: "Organisation admins", where: "/learn/org/results", detail: "Aggregate before and after by face, completion, engagement and CSV export." },
  { area: "Live cohorts", who: "Members, facilitators, organisation admins", where: "/learn/cohorts", detail: "Scheduled sessions, attendance and discussion threads with moderation." },
];

export const EXAMPLE_QUALITY = [
  { label: "Attempts checked", value: "124" },
  { label: "Flagged: attention check missed", value: "5" },
  { label: "Flagged: same answer to (almost) every item", value: "3" },
  { label: "Flagged: finished unusually fast", value: "2" },
  { label: "Timed by the server", value: "118" },
];
