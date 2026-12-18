// swiper example: Parallax Hero
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Parallax Hero",
  summary:
    "A hero banner in layers: a wide background tied to the whole slider's progress drifts at -23%, while each slide's kicker, title, subtitle and text move by their own data-swiper-parallax offsets.",
  section: "Highlights",
  tags: ["parallax", "data-swiper-parallax", "data-swiper-parallax-opacity", "data-swiper-parallax-duration", "navigation", "pagination"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/parallax/parallax.ts",
    "repo/src/modules/navigation/navigation.ts",
    "repo/src/modules/pagination/pagination.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
