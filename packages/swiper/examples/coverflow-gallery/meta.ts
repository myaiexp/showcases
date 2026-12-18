// swiper example: Coverflow Gallery
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Coverflow Gallery',
  summary:
    "A looping 3D carousel: the coverflow effect rotates the side pictures back around the centred one, autoplay advances it, and dynamic bullets track the real slide index.",
  section: 'Highlights',
  tags: ['effect', 'coverflowEffect', 'centeredSlides', 'slidesPerView', 'loop', 'autoplay', 'pagination', 'slideToClickedSlide'],
  docs: [
    'repo/src/pages/swiper-api.mdx',
    'repo/src/modules/effect-coverflow/effect-coverflow.ts',
    'repo/src/modules/autoplay/autoplay.ts',
    'repo/src/modules/pagination/pagination.ts',
    'repo/src/types/options.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
