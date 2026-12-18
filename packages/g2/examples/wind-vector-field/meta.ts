// g2 example: Wind over Europe as a vector field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Wind over Europe as a vector field',
  summary:
    'A grid of wind measurements over Europe drawn with the vector mark: each arrow is turned by rotate and sized and coloured by wind speed, computed from the u and v components.',
  section: 'Highlights',
  tags: ['vector', 'rotate', 'size', 'sequential', 'palette'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/vector.en.md',
    'repo/site/docs/manual/core/scale/linear.en.md',
    'repo/site/docs/manual/core/color.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
