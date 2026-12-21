import { expect, test } from "@playwright/test";
import { EXAMPLE_SCHEDULED_COHORTS, buildPacing, sessionDate } from "../../src/lib/lms/preview-cohort-plan";

test("pacing has 12 weekly rows starting on the cohort start date", () => {
  const weeks = buildPacing("2027-01-18");
  expect(weeks).toHaveLength(12);
  expect(weeks[0].startsOn).toBe("2027-01-18");
  expect(weeks[1].startsOn).toBe("2027-01-25");
  expect(weeks[11].startsOn).toBe("2027-04-05");
});

test("live sessions fall inside their week and check-in windows are planned", () => {
  const weeks = buildPacing(EXAMPLE_SCHEDULED_COHORTS[1].startOn);
  const live = weeks.filter((w) => w.liveSession);
  expect(live.length).toBeGreaterThanOrEqual(6);
  expect(sessionDate(live[0])).toBe("2027-02-10");
  expect(weeks[0].checkins).toContain("self");
  expect(weeks[11].checkins).toEqual(expect.arrayContaining(["manager", "peer"]));
});

test("an invalid start date gives no plan", () => {
  expect(buildPacing("not-a-date")).toEqual([]);
});
