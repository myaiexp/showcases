// g2 example: Parallel coordinates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Parallel coordinates',
  summary:
    'Seven car measurements as parallel axes: a line mark in the parallel coordinate takes a position array of fields, and colour follows weight so each car is one coloured polyline.',
  section: 'Chart Gallery',
  tags: ['line', 'coordinate.parallel', 'encode.position', 'strokeOpacity'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/parallel.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
