/**
 * Cohort scheduling & manager / 360 check-ins (preview).
 *
 * Builds a 12-week pacing calendar from a cohort start date: one focus per
 * fortnight across the six Super-Cube® faces, facilitator live sessions,
 * peer discussion prompts, and the self, manager and peer (360) check-in windows.
 *
 * The EXAMPLE_* data is made up for /learn/preview/cohorts and is labelled
 * "Example data" on screen.
 */
import { constructs } from "@/lib/content";

export type PacingWeek = {
  week: number;
  startsOn: string; // YYYY-MM-DD
  faceId: string | null;
  faceName: string;
  focus: string;
  liveSession: { title: string; dayOffset: number; time: string } | null;
  prompt: string | null;
  checkins: ("self" | "manager" | "peer")[];
};

const PLAN: { face: number | null; focus: string; live?: string; prompt?: string; checkins?: PacingWeek["checkins"] }[] = [
  { face: null, focus: "Welcome and baseline", live: "Kick-off with your facilitator", prompt: "What does good leadership look like to you?", checkins: ["self"] },
  { face: 0, focus: "Face 1: first steps", prompt: "Share one choice you made differently this week." },
  { face: 0, focus: "Face 1: practice", live: "Live session: face 1" },
  { face: 1, focus: "Face 2: first steps", prompt: "Which principle guided a hard decision?" },
  { face: 1, focus: "Face 2: practice", live: "Live session: face 2" },
  { face: 2, focus: "Face 3: first steps", prompt: "What helped you think clearly under pressure?", checkins: ["self", "manager", "peer"] },
  { face: 2, focus: "Face 3: practice", live: "Live session: face 3" },
  { face: 3, focus: "Face 4: first steps", prompt: "Describe a moment you listened before responding." },
  { face: 3, focus: "Face 4: practice", live: "Live session: face 4" },
  { face: 4, focus: "Face 5: first steps", prompt: "Which daily habit made the biggest difference?" },
  { face: 4, focus: "Face 5: practice and face 6", live: "Live session: faces 5 and 6", prompt: "How will you keep these habits going?" },
  { face: null, focus: "After-test, reflection and celebration", live: "Closing session with your facilitator", checkins: ["self", "manager", "peer"] },
];

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isIsoDate(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
}

/** 12 weekly rows starting on startOn (week 1 begins on the start date). */
export function buildPacing(startOn: string): PacingWeek[] {
  if (!isIsoDate(startOn)) return [];
  return PLAN.map((p, i) => {
    const c = p.face == null ? null : constructs[p.face];
    return {
      week: i + 1,
      startsOn: addDays(startOn, i * 7),
      faceId: c?.id ?? null,
      faceName: c?.name ?? (i === 0 ? "Orientation" : "Review"),
      focus: p.focus,
      liveSession: p.live ? { title: p.live, dayOffset: 2, time: "15:00" } : null,
      prompt: p.prompt ?? null,
      checkins: p.checkins ?? [],
    };
  });
}

export function sessionDate(w: PacingWeek): string | null {
  return w.liveSession ? addDays(w.startsOn, w.liveSession.dayOffset) : null;
}

export type ExampleCohort = {
  id: string;
  name: string;
  startOn: string;
  timeZone: string;
  facilitator: string;
  learners: number;
};

export const EXAMPLE_SCHEDULED_COHORTS: ExampleCohort[] = [
  { id: "ex-jan", name: "Example company cohort: January intake", startOn: "2027-01-18", timeZone: "Africa/Johannesburg", facilitator: "Example facilitator", learners: 24 },
  { id: "ex-feb", name: "Example school cohort: February intake", startOn: "2027-02-08", timeZone: "Africa/Johannesburg", facilitator: "Example facilitator", learners: 30 },
  { id: "ex-mar", name: "Example open cohort: March intake", startOn: "2027-03-01", timeZone: "Africa/Johannesburg", facilitator: "Example facilitator", learners: 18 },
];

export const EXAMPLE_THREADS: { prompt: string; posts: { author: string; body: string }[] }[] = [
  {
    prompt: "What does good leadership look like to you?",
    posts: [
      { author: "Example learner 1", body: "Someone who listens first and then decides with the team in mind." },
      { author: "Example learner 2", body: "Being consistent, even when nobody is watching." },
    ],
  },
  {
    prompt: "Share one choice you made differently this week.",
    posts: [{ author: "Example learner 3", body: "I paused before replying to a difficult message and answered calmly." }],
  },
];

/** Example self-report next to manager and peer (360) ratings, 0–100, per face. */
export const EXAMPLE_CHECKINS: Record<string, { self: number; manager: number; peers: number }> = {
  choices: { self: 64, manager: 60, peers: 62 },
  principles: { self: 58, manager: 63, peers: 61 },
  mental: { self: 67, manager: 65, peers: 66 },
  emotional: { self: 55, manager: 61, peers: 59 },
  physical: { self: 70, manager: 68, peers: 69 },
  spiritual: { self: 60, manager: 62, peers: 58 },
};
