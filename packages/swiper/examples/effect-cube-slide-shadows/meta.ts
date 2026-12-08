// swiper example: Cube Face Shadows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cube Face Shadows",
  summary:
    "slideShadows darkens each face as it turns away, which gives the cube its sense of light. With it off every face stays at full brightness and the cube looks flat.",
  section: "Cube Effect",
  tags: ["cubeEffect", "effect", "cubeEffect.slideShadows"],
  docs: [
    "repo/src/modules/effect-cube/effect-cube.ts",
    "repo/src/modules/effect-cube/effect-cube.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
