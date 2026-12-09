// ag-charts example: Legend Pagination
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Legend Pagination',
  summary:
    'When the legend items do not fit in maxWidth and maxHeight they are split into pages with a pagination control. The slider shrinks the legend until it paginates.',
  section: 'Data Elements',
  tags: ['legend.maxWidth', 'legend.maxHeight', 'legend.pagination'],
  docs: [
    `${D}/legend/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
