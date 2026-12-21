import { expect, test } from "@playwright/test";
import {
  EXAMPLE_COHORTS,
  analyticsCsv,
  analyticsXapi,
  combineCohorts,
  faceRows,
  funnelRows,
  overallRow,
  pctChange,
} from "../../src/lib/lms/preview-analytics";

test("percentage change is relative to the baseline", () => {
  expect(pctChange(50, 60)).toBe(20);
  expect(pctChange(0, 10)).toBeNull();
});

test("combined cohorts weight scores by paired learners and sum the funnel", () => {
  const all = combineCohorts(EXAMPLE_COHORTS);
  expect(all.overall.n).toBe(36 + 22 + 41);
  expect(all.funnel.joined).toBe(48 + 30 + 60);
  expect(faceRows(all)).toHaveLength(6);
  expect(funnelRows(all)[0].pct).toBe(100);
});

test("exports hold aggregates only and mark example data", () => {
  const c = EXAMPLE_COHORTS[0];
  const csv = analyticsCsv(c);
  expect(csv.split("\r\n")[0]).toContain("paired_learners");
  expect(csv).toContain("Overall");
  const xapi = analyticsXapi(c);
  expect(xapi).toHaveLength(7);
  expect(xapi[0].actor.objectType).toBe("Group");
  expect(overallRow(c).hidden).toBe(false);
});
