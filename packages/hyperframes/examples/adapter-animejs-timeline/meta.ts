// hyperframes example: anime.js timeline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'anime.js timeline',
  summary:
    'A composition animated by anime.js 4 alone: a paused createTimeline() is pushed onto window.__hfAnime, and the runtime seeks it like any GSAP timeline. The root says data-no-timeline because no GSAP timeline is registered, and v4 never auto-discovers instances, so the push is the whole contract.',
  section: 'Frame adapters',
  tags: ['anime.createTimeline', 'window.__hfAnime', 'autoplay: false', 'anime.stagger', 'data-no-timeline'],
  docs: [
    'repo/packages/core/src/runtime/adapters/animejs.ts',
    'repo/docs/concepts/frame-adapters.mdx',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
