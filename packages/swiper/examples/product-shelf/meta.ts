// swiper example: Product Shelf
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Product Shelf',
  summary:
    "A shop row of product cards with slidesPerView 'auto': free mode keeps it gliding with momentum after a flick, the scrollbar is draggable and the mouse wheel scrolls it.",
  section: 'Highlights',
  tags: ['freeMode', 'slidesPerView', 'spaceBetween', 'slidesOffsetBefore', 'scrollbar', 'mousewheel', 'progress'],
  docs: [
    'repo/src/pages/swiper-api.mdx',
    'repo/src/modules/free-mode/free-mode.ts',
    'repo/src/modules/scrollbar/scrollbar.ts',
    'repo/src/modules/mousewheel/mousewheel.ts',
    'repo/src/types/options.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
