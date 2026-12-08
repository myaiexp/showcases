// textmode-js example: Gaussian scatter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gaussian scatter',
  summary:
    'The same point cloud drawn twice: uniform with random() on the left, and clustered around the middle with randomGaussian() on the right. A slider sets the standard deviation.',
  section: 'Randomness and Noise',
  tags: ['randomGaussian', 'random'],
  docs: ['repo/docs/randomness-math-vectors-and-noise.md', 'repo/api/textmode.js/classes/Textmodifier/methods/randomGaussian.md', 'repo/api/textmode.js/classes/Textmodifier/methods/random.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
