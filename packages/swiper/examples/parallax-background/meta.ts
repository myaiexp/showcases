// swiper example: Parallax Background
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Parallax Background",
  summary: "A direct child of the swiper with data-swiper-parallax=\"-23%\" travels by that share of its own width as the slider moves, so a background wider than the slider drifts behind the slides.",
  section: "Parallax",
  tags: ["parallax","data-swiper-parallax","speed"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/parallax/parallax.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
