// g2 example: Bi-directional bar chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bi-directional bar chart',
  summary:
    'Completed and uncompleted tasks per group on opposite sides of the axis: y is a function that negates one series, the coordinate is transposed, and the negative side is drawn as outlines.',
  section: 'Chart Gallery',
  tags: ['interval', 'transpose', 'encode.y', 'style.fill', 'labelFormatter'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/bi-directional-bar.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
