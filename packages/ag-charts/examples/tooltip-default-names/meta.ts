// ag-charts example: Default Tooltip Names
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Default Tooltip Names',
  summary:
    'Two stacked bar series share a shared tooltip. The series that sets yName shows that name in the tooltip and legend, while the one without it falls back to its yKey.',
  section: 'Interactivity',
  tags: ['tooltip', 'yName', 'xName', 'yKey'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
