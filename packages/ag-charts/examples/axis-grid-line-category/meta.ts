// ag-charts example: Category Grid Lines
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Category Grid Lines',
  summary:
    'Grid lines are on by default for number, log and time axes and off for category axes. The toggles flip gridLine.enabled on each axis.',
  section: 'Axes',
  tags: ['gridLine.enabled'],
  docs: [
    `${D}/axes-grid-lines/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
