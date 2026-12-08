// swiper example: Progress Scrubber
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Progress Scrubber",
  summary:
    "A range input drives the slider with setProgress(p) and the progress event moves the input back as you swipe; letting go calls slideToClosest() to snap to the nearest slide.",
  section: "Methods & Properties",
  tags: ["setProgress", "progress", "slideToClosest", "translate"],
  docs: [
    "repo/src/core/core.ts",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
