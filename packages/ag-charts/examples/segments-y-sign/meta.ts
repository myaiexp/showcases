// ag-charts example: Style Segments: Above and Below Zero
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Style Segments: Above and Below Zero',
  summary:
    'The area series is green above zero and red below it, because segmentation along the y axis styles everything up to stop: 0 with its own fill and stroke.',
  section: 'Data Elements',
  tags: ['segmentation.key', 'segments', 'stop'],
  docs: [
    `${D}/style-segments/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
