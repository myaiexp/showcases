// swiper example: Keyboard Arrow Keys
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Keyboard Arrow Keys",
  summary: "With keyboard enabled the arrow keys call slidePrev and slideNext, and keyPress reports each key. onlyInViewport (on by default) limits control to sliders that are visible. In a card, keys are left alone so the page's sliders do not all move together.",
  section: "Keyboard Control",
  tags: ["keyboard","enabled","onlyInViewport","keyPress","enable","disable"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/keyboard/keyboard.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
