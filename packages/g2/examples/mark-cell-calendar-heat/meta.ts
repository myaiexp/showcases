// g2 example: Cell heat grid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cell heat grid',
  summary:
    'The cell mark as a month-by-year grid of mean daily maximum temperature in Seattle: group with color max on a transform collapses days into cells and a sequential palette shades them.',
  section: 'Mark',
  tags: ['cell', 'group', 'scale.color.palette', 'sequential', 'inset'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/cell.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
