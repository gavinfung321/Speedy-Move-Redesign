import { unstable_cache } from "next/cache";
import { loadReviewSnapshot, usableSnapshot } from "@/lib/gbp-reviews";

export const reviewTag = "speedy-public-reviews-v1";

// Only pages that display reviews inherit the hourly ISR interval. Google requests
// remain uncached inside the loader. Cache only the validated public data.
const readSnapshot = unstable_cache(async () => {
  const snapshot = await loadReviewSnapshot();
  if (!usableSnapshot(snapshot)) {
    // Fail a cold build or regeneration rather than cache an empty carousel.
    throw new Error("No valid Google review snapshot for prerendering");
  }
  return snapshot;
}, [reviewTag], { revalidate: 3600, tags: [reviewTag] });

export async function loadPageReviews() {
  const snapshot = await readSnapshot();
  // Next may return the previous snapshot if revalidation failed. Never
  // renew its original retention window, even if the data cache is warm.
  return usableSnapshot(snapshot) ? snapshot.data : null;
}
