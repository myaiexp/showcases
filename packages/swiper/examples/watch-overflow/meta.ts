// swiper example: Watch Overflow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Watch Overflow",
  summary:
    "watchOverflow disables the slider and hides its navigation when every slide already fits: with slidesPerView 3, three slides lock it and a fourth unlocks it, firing lock and unlock.",
  section: "Parameters",
  tags: ["watchOverflow", "isLocked", "lock", "unlock", "update"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/types/events.ts",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
