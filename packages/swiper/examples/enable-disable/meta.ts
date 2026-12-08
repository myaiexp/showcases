// swiper example: Enable and Disable
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Enable and Disable",
  summary:
    "disable() switches the whole slider off: navigation hides, swipes and clicks do nothing and the container gets the swiper-disabled class, which this example greys out. enable() brings it back.",
  section: "Methods & Properties",
  tags: ["enable", "disable", "enabled", "swiper-disabled"],
  docs: [
    "repo/src/core/core.ts",
    "repo/src/types/options.ts",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
