#!/usr/bin/env node
/**
 * Weekly mobile speed scores (Lighthouse, mobile preset) for key Super-Cube® pages.
 * Reads the Lighthouse JSON reports in <dir> named <slug>.report.json and writes:
 *   - <dir>/mobile-speed.md    a Markdown table (also appended to $GITHUB_STEP_SUMMARY)
 *   - <dir>/mobile-speed.json  the same numbers, for the weekly review to read
 * Usage: node scripts/mobile-speed-summary.mjs <dir> <base-url> "/|/fr|..."
 */
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [dir = "lighthouse-reports", baseUrl = "", pathsArg = ""] = process.argv.slice(2);
const paths = pathsArg.split("|").map((p) => p.trim()).filter(Boolean);

export function slugFor(path) {
  return path === "/" ? "home" : path.replace(/^\//, "").replace(/\//g, "_");
}

const pct = (v) => (typeof v === "number" ? Math.round(v * 100) : null);
const ms = (v) => (typeof v === "number" ? Math.round(v) : null);
const cls = (v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : null);

const rows = [];
for (const path of paths) {
  const file = join(dir, `${slugFor(path)}.report.json`);
  const row = { path, url: `${baseUrl}${path === "/" ? "/" : path}` };
  if (!existsSync(file)) {
    rows.push({ ...row, error: "no report" });
    continue;
  }
  try {
    const lhr = JSON.parse(readFileSync(file, "utf8"));
    if (lhr.runtimeError) {
      rows.push({ ...row, error: lhr.runtimeError.code || "runtime error" });
      continue;
    }
    const a = lhr.audits || {};
    rows.push({
      ...row,
      finalUrl: lhr.finalDisplayedUrl || lhr.finalUrl,
      performance: pct(lhr.categories?.performance?.score),
      accessibility: pct(lhr.categories?.accessibility?.score),
      bestPractices: pct(lhr.categories?.["best-practices"]?.score),
      seo: pct(lhr.categories?.seo?.score),
      lcpMs: ms(a["largest-contentful-paint"]?.numericValue),
      cls: cls(a["cumulative-layout-shift"]?.numericValue),
      tbtMs: ms(a["total-blocking-time"]?.numericValue),
      fcpMs: ms(a["first-contentful-paint"]?.numericValue),
      speedIndexMs: ms(a["speed-index"]?.numericValue),
      lighthouseVersion: lhr.lighthouseVersion,
    });
  } catch (e) {
    rows.push({ ...row, error: `unreadable report: ${e.message}` });
  }
}

const show = (v, suffix = "") => (v === null || v === undefined ? "–" : `${v}${suffix}`);
const when = new Date();
const sast = new Intl.DateTimeFormat("en-ZA", {
  timeZone: "Africa/Johannesburg",
  dateStyle: "medium",
  timeStyle: "short",
}).format(when);

const lines = [
  `# Super-Cube® mobile speed scores`,
  "",
  `Lighthouse mobile preset · ${baseUrl} · ${sast} SAST`,
  "",
  "| Page | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |",
  "|---|---:|---:|---:|---:|---:|---:|---:|",
];
for (const r of rows) {
  if (r.error) {
    lines.push(`| ${r.path} | – | – | – | – | – | – | – | (${r.error}) |`);
    continue;
  }
  lines.push(
    `| ${r.path} | ${show(r.performance)} | ${show(r.accessibility)} | ${show(r.bestPractices)} | ${show(r.seo)} | ${show(r.lcpMs, " ms")} | ${show(r.cls)} | ${show(r.tbtMs, " ms")} |`,
  );
}
lines.push("", "Scores are 0–100. Lab data from one run per page on the GitHub runner; small week-to-week changes are normal.", "");
const md = lines.join("\n");

writeFileSync(join(dir, "mobile-speed.md"), md);
writeFileSync(
  join(dir, "mobile-speed.json"),
  JSON.stringify({ baseUrl, generatedAt: when.toISOString(), formFactor: "mobile", pages: rows }, null, 2),
);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
process.stdout.write(md);

// Fail only when no page produced a score at all (a single flaky page is reported in the table).
if (!rows.some((r) => typeof r.performance === "number")) {
  console.error("No Lighthouse scores were produced.");
  process.exit(1);
}
