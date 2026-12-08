// swiper example: Custom Progress Effect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Custom Progress Effect",
  summary:
    "A transition built by hand: watchSlidesProgress gives each slide a progress number, the progress event scales, turns and fades every picture from it, and setTransition hands them the transition duration.",
  section: "Events",
  tags: ["progress", "setTransition", "watchSlidesProgress", "slide.progress"],
  docs: [
    "repo/src/types/events.ts",
    "repo/src/types/options.ts",
    "repo/src/core/update/updateSlidesProgress.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
