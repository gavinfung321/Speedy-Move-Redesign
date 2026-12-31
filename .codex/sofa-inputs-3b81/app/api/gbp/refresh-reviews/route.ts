import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { loadReviewSnapshot, usableSnapshot } from "@/lib/gbp-reviews";
import { reviewTag } from "@/lib/review-isr";

export const dynamic = "force-dynamic";

// Optional scheduled refresh. Without a scheduler, ISR checks the same
// daily snapshot on demand. Never return provider data or credentials.
export async function GET(request: Request) {
  const respond = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "private, no-store" } });
  const secret = process.env.CRON_SECRET;
  if (!secret) return respond(404);
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return respond(401);

  const snapshot = await loadReviewSnapshot();
  if (!usableSnapshot(snapshot) || Date.now() - snapshot.saved >= 86_400_000) return respond(503);
  revalidateTag(reviewTag, { expire: 86_400 });
  return respond(204);
}
