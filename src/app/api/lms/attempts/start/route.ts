import { NextResponse } from "next/server";
import { requireUser } from "@/lib/lms/server/context";
import { issueStartTicket } from "@/lib/lms/server/attempt-timing";
import { getProgramme } from "@/lib/programmes";
import { limitRequest } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

/**
 * Issue a signed start ticket for a signed-in learner's assessment, so the
 * server can time the attempt on its own clock (see attempt-timing.ts).
 */
export async function GET(request: Request) {
  const ctx = await requireUser();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  const limited = await limitRequest(request, "attempts", [`user:${ctx.user.id}`]);
  if (limited) return limited;
  const url = new URL(request.url);
  const phase = url.searchParams.get("phase") ?? "";
  const programme = getProgramme(String(url.searchParams.get("programmeId") || ""));
  if (!programme || !["pre", "mid", "post"].includes(phase)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const ticket = issueStartTicket(ctx.user.id, phase, programme.id);
  return NextResponse.json({ ticket }, { headers: { "Cache-Control": "private, no-store" } });
}
