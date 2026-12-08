// textmode-js example: Independent random streams
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Independent random streams',
  summary:
    'Particles take their positions from randomStream(\'particles\') and their colours from randomStream(\'palette\'). Changing the particle count re-rolls positions but not the colour order, because the streams advance independently.',
  section: 'Randomness and Noise',
  tags: ['randomStream', 'TextmodeRandom', 'random'],
  docs: ['repo/docs/randomness-math-vectors-and-noise.md', 'repo/api/textmode.js/classes/Textmodifier/methods/randomStream.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
