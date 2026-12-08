// swiper example: Manual Init
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Manual Init",
  summary:
    "With init: false the constructor builds the instance but touches nothing; handlers can be attached first, then swiper.init() lays the slider out and fires beforeInit, init and afterInit.",
  section: "Methods & Properties",
  tags: ["init", "beforeInit", "afterInit", "initialized"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/core.ts",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
