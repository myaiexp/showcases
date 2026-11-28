// g2 example: Vector mark field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Vector mark field',
  summary:
    'A small grid of arrows from the vector mark: the rotate channel turns each arrow by atan2 of its components, size and colour follow the magnitude and arrowSize sets the head.',
  section: 'Mark',
  tags: ['vector', 'encode.rotate', 'encode.size', 'scale.color.palette', 'arrowSize'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/vector.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
