// ag-charts example: Label Placement Fallback
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Label Placement Fallback',
  summary:
    'placement can be an ordered list, so a label that does not fit in its first position moves to the next. A slider changes the spacing and another the bar height.',
  section: 'Data Elements',
  tags: ['label.placement', 'label.spacing'],
  docs: [
    `${D}/series-labels/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
