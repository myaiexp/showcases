// swiper example: Coverflow Depth And Scale
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Coverflow Depth And Scale",
  summary:
    "depth moves side slides away from the viewer along Z; scale (below 1) also shrinks them. Together they decide how steeply the row falls away from the centre.",
  section: "Coverflow Effect",
  tags: ["coverflowEffect", "effect", "coverflowEffect.depth", "coverflowEffect.scale"],
  docs: [
    "repo/src/modules/effect-coverflow/effect-coverflow.ts",
    "repo/src/modules/effect-coverflow/effect-coverflow.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
