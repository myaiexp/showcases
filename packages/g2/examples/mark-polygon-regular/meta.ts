// g2 example: Polygon mark shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Polygon mark shapes',
  summary:
    'The polygon mark takes an array of [x, y] vertices per row through encode.x and encode.y: here regular polygons from triangle to octagon, each generated in code and coloured by name.',
  section: 'Mark',
  tags: ['polygon', 'encode.x', 'encode.y', 'encode.color'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/polygon.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
