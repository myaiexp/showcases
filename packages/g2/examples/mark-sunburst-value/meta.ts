// g2 example: Sunburst value field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sunburst value field',
  summary:
    'A small nested object drawn by the plot-extension sunburst mark: encode.value names the field to sum, and a parent without its own value takes the total of its children.',
  section: 'Mark',
  tags: ['sunburst', 'encode.value', 'extend', 'plotlib'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/sunburst.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
