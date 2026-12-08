// textmode-js example: Seeded starfield
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Seeded starfield',
  summary:
    'The seed option makes random() repeat, so each seed always lays out the same stars; randomSeed() restarts the sequence without recreating the sketch. A selector switches seeds.',
  section: 'Randomness and Noise',
  tags: ['seed', 'random', 'randomSeed'],
  docs: ['repo/docs/randomness-math-vectors-and-noise.md', 'repo/api/textmode.js/classes/Textmodifier/methods/random.md', 'repo/api/textmode.js/classes/Textmodifier/methods/randomSeed.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
