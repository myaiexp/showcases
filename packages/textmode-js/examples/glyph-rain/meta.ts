// textmode-js example: Glyph rain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Glyph rain',
  summary:
    'Falling columns of flickering digits, letters, card suits and Greek letters with white heads and fading green tails. Drop positions and speeds come from one named random stream and the flickering glyphs from another, so the rain is the same on every visit while the glyphs churn; deltaTime keeps the fall speed independent of frame rate.',
  section: 'Highlights',
  tags: ['randomStream', 'TextmodeRandom.random', 'seed', 'deltaTime', 'charColor', 'point'],
  docs: ['repo/docs/randomness-math-vectors-and-noise.md', 'repo/docs/animation-and-timing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
