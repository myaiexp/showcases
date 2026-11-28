// g2 example: Gantt chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gantt chart',
  summary:
    'An event plan as floating bars: an interval mark with y and y1 channels for start and end time in a transposed coordinate, one row per task.',
  section: 'Chart Gallery',
  tags: ['interval', 'encode.y1', 'transpose', 'elementHighlight'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/gantt.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
