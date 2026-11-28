// g2 example: Trail line with varying width
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Trail line with varying width',
  summary:
    'The trail shape draws a line whose width follows the size channel: here a seeded series whose absolute change sets the stroke, so volatile stretches swell.',
  section: 'Mark',
  tags: ['line', 'shape.trail', 'encode.size', 'scale.size.range'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/line.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
