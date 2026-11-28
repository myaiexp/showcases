// g2 example: Arc diagram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arc diagram',
  summary:
    'Les Miserables characters on one baseline with an arc per co-appearance: arcs are sampled half-sine curves drawn by a line mark with series per link, and nodes are points coloured by group.',
  section: 'Chart Gallery',
  tags: ['line', 'point', 'encode.series', 'data.custom', 'miserable'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/arcdiagram.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
