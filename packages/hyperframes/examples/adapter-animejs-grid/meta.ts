// hyperframes example: anime.js grid stagger
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'anime.js grid stagger',
  summary:
    'anime.stagger() with a grid and from: \'center\' spreads delays across 144 dots as a ripple, and the whole thing is one paused anime timeline on window.__hfAnime. Because the runtime seeks the timeline, scrubbing to any frame shows the wave exactly where it was.',
  section: 'Frame adapters',
  tags: ['anime.stagger', 'grid', 'from: center', 'anime.createTimeline', 'window.__hfAnime'],
  docs: [
    'repo/packages/core/src/runtime/adapters/animejs.ts',
    'repo/docs/concepts/frame-adapters.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
