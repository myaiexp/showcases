// swiper example: Mousewheel Sensitivity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mousewheel Sensitivity",
  summary: "With the Mousewheel module and free mode, each wheel tick moves the row by its delta multiplied by sensitivity. Higher values scroll further per tick. In a card, a scripted wheel sends the events.",
  section: "Mousewheel Control",
  tags: ["mousewheel","sensitivity","freeMode"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/mousewheel/mousewheel.ts","repo/src/modules/free-mode/free-mode.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
