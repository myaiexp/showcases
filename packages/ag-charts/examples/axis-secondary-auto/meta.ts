// ag-charts example: Automatic Secondary Axis
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Automatic Secondary Axis',
  summary:
    'A line series with a new yKeyAxis name gets a second y axis on the right created for it, with no axes option at all. The two bar series stay on the default y axis.',
  section: 'Axes',
  tags: ['yKeyAxis'],
  docs: [
    `${D}/axes-secondary/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
