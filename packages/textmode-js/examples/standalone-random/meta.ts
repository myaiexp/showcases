// textmode-js example: Standalone TextmodeRandom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Standalone TextmodeRandom',
  summary:
    'Eight tiles each built from their own new TextmodeRandom, seeded by a text field and the tile number. The same seed gives the same tiles with no sketch involved.',
  section: 'Randomness and Noise',
  tags: ['TextmodeRandom', 'random'],
  docs: ['repo/docs/randomness-math-vectors-and-noise.md', 'repo/api/textmode.js/classes/TextmodeRandom.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
