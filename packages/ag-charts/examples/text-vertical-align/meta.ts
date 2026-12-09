// ag-charts example: Vertical Alignment of Segments
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Vertical Alignment of Segments',
  summary:
    'Segments of different sizes share a baseline by default. verticalAlign set to middle or bottom moves them together, which matters where text has descenders or an emoji sits among words. A select applies one value to every segment.',
  section: 'Layout & Styling',
  tags: ['verticalAlign', 'baseline', 'middle', 'bottom', 'TextSegment'],
  docs: [
    `${D}/text/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
