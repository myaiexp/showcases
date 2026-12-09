// ag-charts example: Secondary Axes with Custom Keys
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Secondary Axes with Custom Keys',
  summary:
    'Axes with descriptive keys, profit and revenue, are linked to series by yKeyAxis and given a position and title. The default y axis is not used at all.',
  section: 'Axes',
  tags: ['axes', 'yKeyAxis', 'position', 'title'],
  docs: [
    `${D}/axes-secondary/index.mdoc`,
    `${D}/axes-position/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
