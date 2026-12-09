// ag-charts example: Label Collision Avoidance
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Label Collision Avoidance',
  summary:
    'Bar labels that do not fit are wrapped, shrunk towards minimumFontSize, truncated or hidden. Toggles switch each strategy on and a slider changes maxWidth.',
  section: 'Data Elements',
  tags: ['label.maxWidth', 'label.maxHeight', 'label.wrapping', 'label.truncate', 'label.minimumFontSize'],
  docs: [
    `${D}/series-labels/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
