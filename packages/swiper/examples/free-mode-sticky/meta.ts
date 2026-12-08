// swiper example: Free Mode Sticky
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Free Mode Sticky",
  summary: "With sticky on, free mode still glides, but when the momentum runs out it snaps to the closest slide position instead of stopping anywhere. Turn it off and the row rests mid-slide.",
  section: "Free Mode",
  tags: ["freeMode","sticky","momentum","activeIndex"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/free-mode/free-mode.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
