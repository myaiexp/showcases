// swiper example: Free Mode Momentum
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Free Mode Momentum",
  summary: "In free mode a flick keeps the slider gliding after release. momentumRatio scales how far it travels and momentumVelocityRatio scales how much your release speed counts. Both are read at each release.",
  section: "Free Mode",
  tags: ["freeMode","momentum","momentumRatio","momentumVelocityRatio","minimumVelocity"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/free-mode/free-mode.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
