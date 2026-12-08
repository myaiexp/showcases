// swiper example: Rewind Mode
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Rewind Mode",
  summary:
    "rewind: true sends slideNext() on the last slide back to the first and slidePrev() on the first to the last, animating across the whole row instead of looping.",
  section: "Parameters",
  tags: ["rewind", "slideNext", "slidePrev", "previousIndex", "navigation"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
