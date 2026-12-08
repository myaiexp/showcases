// swiper example: History Slide Paths
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "History Slide Paths",
  summary:
    "The History module gives every slide a real path (key/slide-name) with history.pushState, and a slider created at such a path opens on that slide. It runs in an iframe page of its own with a real same-origin URL.",
  section: "History Navigation",
  tags: ["history", "history.key", "history.replaceState", "data-history"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/history/history.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
