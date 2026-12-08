// swiper example: History Root And Query
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "History Root And Query",
  summary:
    "history.root sets the page root the slide paths hang from, key the segment before the slide name, and keepQuery whether the page query string survives. Change them and see the URL the module writes.",
  section: "History Navigation",
  tags: ["history.root", "history.key", "history.keepQuery", "data-history"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/history/history.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
