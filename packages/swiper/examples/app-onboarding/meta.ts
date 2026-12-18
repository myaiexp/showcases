// swiper example: App Onboarding
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "App Onboarding",
  summary:
    "Welcome screens for an app: clickable bullets and a Next button, and a slideChange handler that reads isEnd to turn the button into Get started on the last screen.",
  section: "Highlights",
  tags: ["pagination", "clickable", "slideChange", "isEnd", "isBeginning", "slideNext", "slideTo"],
  docs: [
    "repo/src/core/core.ts",
    "repo/src/types/events.ts",
    "repo/src/modules/pagination/pagination.ts",
    "repo/src/pages/swiper-api.mdx",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
