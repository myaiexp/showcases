// swiper example: Lazy Loading Preloader
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Lazy Loading Preloader",
  summary: "Swiper has no lazy API of its own: put loading=\"lazy\" on the image and a swiper-lazy-preloader element beside it, and Swiper removes the spinner when the image loads. The pictures here are data URLs, so each src is set late to show the wait.",
  section: "Lazy Loading",
  tags: ["loading=\"lazy\"","swiper-lazy-preloader","lazyPreload","lazyPreloadPrevNext"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/types/options.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
