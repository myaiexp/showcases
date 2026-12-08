// textmode-js example: random() overloads
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'random() overloads',
  summary:
    'Four rows of random values, one for each overload: random(), random(max), random(min, max) and random(array). They refresh a few times a second.',
  section: 'Randomness and Noise',
  tags: ['random'],
  docs: ['repo/docs/randomness-math-vectors-and-noise.md', 'repo/api/textmode.js/classes/Textmodifier/methods/random.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
