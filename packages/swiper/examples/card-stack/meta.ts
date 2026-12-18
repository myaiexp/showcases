// swiper example: Card Stack
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Card Stack",
  summary:
    "A deck of picture cards: the cards effect stacks each later slide a little further back and turned, and throwing the top card left or right brings the next one forward.",
  section: "Highlights",
  tags: ["effect", "cardsEffect", "perSlideOffset", "perSlideRotate", "grabCursor", "slideNext", "slidePrev"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/effect-cards/effect-cards.ts",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
