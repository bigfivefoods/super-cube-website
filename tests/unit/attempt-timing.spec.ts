import { expect, test } from "@playwright/test";
import { checkStartTicket, issueStartTicket } from "../../src/lib/lms/server/attempt-timing";

process.env.NEWSLETTER_SESSION_SECRET ||= "unit-test-secret";
const t0 = Date.UTC(2026, 11, 21, 8, 0, 0);
const who = { userId: "u1", phase: "pre", programmeId: "adults" };

test("a normal attempt with a valid ticket is verified", () => {
  const tk = issueStartTicket("u1", "pre", "adults", t0)!;
  const r = checkStartTicket(tk, { ...who, clientDurationMs: 300_000, items: 29 }, t0 + 300_000);
  expect(r.status).toBe("verified");
  expect(r.serverTooFast).toBe(false);
});

test("a rushed attempt is flagged on the server clock even if the device reports a long time", () => {
  const tk = issueStartTicket("u1", "pre", "adults", t0)!;
  const r = checkStartTicket(tk, { ...who, clientDurationMs: 5_000, items: 29 }, t0 + 5_000);
  expect(r.serverTooFast).toBe(true);
  const tampered = checkStartTicket(tk, { ...who, clientDurationMs: 60_000, items: 29 }, t0 + 5_000);
  expect(tampered.serverTooFast).toBe(true);
});

test("a resumed draft is not flagged on timing", () => {
  const tk = issueStartTicket("u1", "pre", "adults", t0)!;
  const r = checkStartTicket(tk, { ...who, clientDurationMs: 900_000, items: 29 }, t0 + 20_000);
  expect(r.status).toBe("resumed");
  expect(r.serverTooFast).toBe(false);
});

test("altered, mismatched, missing and expired tickets are recorded, never trusted", () => {
  const tk = issueStartTicket("u1", "pre", "adults", t0)!;
  const base = { ...who, clientDurationMs: null, items: 29 };
  expect(checkStartTicket(tk.slice(0, -2) + "xx", base, t0 + 1000).status).toBe("invalid");
  expect(checkStartTicket(tk, { ...base, userId: "u2" }, t0 + 1000).status).toBe("mismatch");
  expect(checkStartTicket(tk, { ...base, phase: "post" }, t0 + 1000).status).toBe("mismatch");
  expect(checkStartTicket(undefined, base, t0).status).toBe("missing");
  expect(checkStartTicket(tk, base, t0 + 8 * 86_400_000).status).toBe("expired");
});
