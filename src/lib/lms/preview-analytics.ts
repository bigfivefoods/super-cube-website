/**
 * Organisation & cohort analytics (preview).
 *
 * Turns cohort-level aggregates into display rows: before/after by the six
 * Super-Cube® faces, the completion funnel, and aggregate CSV / xAPI exports.
 * Everything here works on aggregates only; it never sees a learner's name or
 * a single learner's answers.
 *
 * The EXAMPLE_* data below is made up for the preview at /learn/preview/analytics.
 * It is labelled "Example data" on screen and is not from any real organisation.
 */
import { constructs } from "@/lib/content";
import { csvCell } from "@/lib/lms/cohort-stats";

export type FaceId = (typeof constructs)[number]["id"];

export type FaceAggregate = {
  /** learners with both a baseline and an after-test */
  n: number;
  before: number;
  after: number;
};

export type Funnel = {
  joined: number;
  baseline: number;
  started: number;
  halfway: number;
  completed: number;
  remeasured: number;
  certified: number;
};

export type CohortAggregate = {
  id: string;
  /** English label; translated on screen */
  name: string;
  kind: "company" | "school";
  faces: Record<string, FaceAggregate>;
  overall: FaceAggregate;
  funnel: Funnel;
};

export const FUNNEL_STEPS: { key: keyof Funnel; label: string }[] = [
  { key: "joined", label: "Joined the cohort" },
  { key: "baseline", label: "Took the baseline" },
  { key: "started", label: "Started the lessons" },
  { key: "halfway", label: "Reached halfway" },
  { key: "completed", label: "Completed the pathway" },
  { key: "remeasured", label: "Took the after-test" },
  { key: "certified", label: "Earned a certificate" },
];

/** Smallest group whose averages are shown (same rule as organisation results). */
export const MIN_GROUP = 3;

const f = (n: number, before: number, after: number): FaceAggregate => ({ n, before, after });

export const EXAMPLE_COHORTS: CohortAggregate[] = [
  {
    id: "example-company-a",
    name: "Example company cohort A",
    kind: "company",
    overall: f(36, 58.4, 66.1),
    faces: {
      choices: f(36, 60.2, 66.8),
      principles: f(36, 55.1, 65.9),
      mental: f(36, 61.0, 67.4),
      emotional: f(36, 54.8, 64.7),
      physical: f(36, 62.3, 67.0),
      spiritual: f(36, 57.0, 64.9),
    },
    funnel: { joined: 48, baseline: 46, started: 44, halfway: 40, completed: 37, remeasured: 36, certified: 34 },
  },
  {
    id: "example-company-b",
    name: "Example company cohort B",
    kind: "company",
    overall: f(22, 61.2, 67.0),
    faces: {
      choices: f(22, 62.0, 67.1),
      principles: f(22, 58.9, 66.4),
      mental: f(22, 63.5, 68.2),
      emotional: f(22, 59.0, 66.9),
      physical: f(22, 64.1, 67.8),
      spiritual: f(22, 59.7, 65.6),
    },
    funnel: { joined: 30, baseline: 29, started: 27, halfway: 25, completed: 23, remeasured: 22, certified: 21 },
  },
  {
    id: "example-school",
    name: "Example school cohort",
    kind: "school",
    overall: f(41, 52.6, 60.3),
    faces: {
      choices: f(41, 53.4, 60.1),
      principles: f(41, 50.8, 60.9),
      mental: f(41, 55.0, 61.2),
      emotional: f(41, 49.7, 59.4),
      physical: f(41, 56.2, 61.8),
      spiritual: f(41, 50.5, 58.4),
    },
    funnel: { joined: 60, baseline: 57, started: 55, halfway: 49, completed: 43, remeasured: 41, certified: 39 },
  },
];

export const round1 = (v: number) => Math.round(v * 10) / 10;

/** Percentage change from before to after, e.g. 58.4 -> 66.1 gives 13.2. */
export function pctChange(before: number, after: number): number | null {
  if (!Number.isFinite(before) || !Number.isFinite(after) || before <= 0) return null;
  return round1(((after - before) / before) * 100);
}

export type AnalyticsRow = {
  id: string;
  name: string;
  color: string;
  n: number;
  hidden: boolean;
  before?: number;
  after?: number;
  points?: number;
  pct?: number | null;
};

function row(id: string, name: string, color: string, a: FaceAggregate | undefined): AnalyticsRow {
  if (!a || a.n < MIN_GROUP) return { id, name, color, n: a?.n ?? 0, hidden: true };
  return {
    id,
    name,
    color,
    n: a.n,
    hidden: false,
    before: round1(a.before),
    after: round1(a.after),
    points: round1(a.after - a.before),
    pct: pctChange(a.before, a.after),
  };
}

export function faceRows(c: CohortAggregate): AnalyticsRow[] {
  return constructs.map((k) => row(k.id, k.name, k.color, c.faces[k.id]));
}

export function overallRow(c: CohortAggregate): AnalyticsRow {
  return row("overall", "Overall", "#111827", c.overall);
}

/** Combine cohorts: weighted by paired learners for scores, summed for the funnel. */
export function combineCohorts(list: CohortAggregate[]): CohortAggregate {
  const merge = (pick: (c: CohortAggregate) => FaceAggregate | undefined): FaceAggregate => {
    let n = 0;
    let before = 0;
    let after = 0;
    for (const c of list) {
      const a = pick(c);
      if (!a) continue;
      n += a.n;
      before += a.before * a.n;
      after += a.after * a.n;
    }
    return n ? { n, before: before / n, after: after / n } : { n: 0, before: 0, after: 0 };
  };
  const faces: Record<string, FaceAggregate> = {};
  for (const k of constructs) faces[k.id] = merge((c) => c.faces[k.id]);
  const funnel = {} as Funnel;
  for (const s of FUNNEL_STEPS) funnel[s.key] = list.reduce((sum, c) => sum + (c.funnel[s.key] ?? 0), 0);
  return {
    id: "all",
    name: "All example cohorts",
    kind: "company",
    faces,
    overall: merge((c) => c.overall),
    funnel,
  };
}

export function funnelRows(c: CohortAggregate) {
  const base = c.funnel.joined;
  return FUNNEL_STEPS.map((s) => ({
    ...s,
    count: c.funnel[s.key],
    pct: base > 0 ? Math.round((c.funnel[s.key] / base) * 100) : 0,
  }));
}

/** Aggregate CSV: one line per face, then overall, then the funnel. No names. */
export function analyticsCsv(c: CohortAggregate, label = c.name): string {
  const lines = [["cohort", "measure", "paired_learners", "before_mean", "after_mean", "change_points", "change_percent"].join(",")];
  for (const r of [...faceRows(c), overallRow(c)]) {
    lines.push(
      [label, r.name, r.n, r.hidden ? "" : r.before!, r.hidden ? "" : r.after!, r.hidden ? "" : r.points!, r.hidden ? "" : (r.pct ?? "")]
        .map((v) => csvCell(v as string | number))
        .join(","),
    );
  }
  lines.push("");
  lines.push(["cohort", "funnel_step", "learners", "share_of_joined_percent"].join(","));
  for (const s of funnelRows(c)) {
    lines.push([label, s.label, s.count, s.pct].map((v) => csvCell(v as string | number)).join(","));
  }
  return lines.join("\r\n") + "\r\n";
}

const SITE = "https://www.super-cube.me";

/**
 * Aggregate xAPI statements (one per face plus overall), suitable for a
 * corporate or school learning record store. Actors are cohorts, not people.
 */
export function analyticsXapi(c: CohortAggregate, label = c.name, at = "2026-12-21T06:00:00.000Z") {
  const stmt = (r: AnalyticsRow) => ({
    actor: {
      objectType: "Group",
      name: label,
      account: { homePage: SITE, name: `cohort:${c.id}` },
    },
    verb: {
      id: "http://adlnet.gov/expapi/verbs/scored",
      display: { "en-US": "scored" },
    },
    object: {
      objectType: "Activity",
      id: `${SITE}/learn/assessment/post#${r.id}`,
      definition: {
        type: "http://adlnet.gov/expapi/activities/assessment",
        name: { "en-US": r.id === "overall" ? "Super-Cube® after-test: overall" : `Super-Cube® after-test: ${r.name}` },
      },
    },
    result: {
      score: {
        min: 0,
        max: 100,
        raw: r.after,
        scaled: r.after != null ? Math.round((r.after / 100) * 1000) / 1000 : undefined,
      },
      extensions: {
        [`${SITE}/xapi/ext/baseline-mean`]: r.before,
        [`${SITE}/xapi/ext/change-points`]: r.points,
        [`${SITE}/xapi/ext/change-percent`]: r.pct,
        [`${SITE}/xapi/ext/paired-learners`]: r.n,
        [`${SITE}/xapi/ext/example-data`]: true,
      },
    },
    context: {
      contextActivities: { grouping: [{ id: `${SITE}/learn`, definition: { name: { "en-US": "Super-Cube® Learn" } } }] },
    },
    timestamp: at,
  });
  return [...faceRows(c), overallRow(c)].filter((r) => !r.hidden).map(stmt);
}
