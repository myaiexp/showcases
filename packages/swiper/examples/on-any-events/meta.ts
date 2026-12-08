// swiper example: Any Event
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Any Event",
  summary:
    "swiper.onAny() receives every event Swiper emits by name, counted here as the slider moves; once() attaches a handler that removes itself after one call, and offAny() stops the catch-all.",
  section: "Events",
  tags: ["onAny", "offAny", "once", "off", "on"],
  docs: [
    "repo/src/core/core.ts",
    "repo/src/pages/swiper-api.mdx",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
