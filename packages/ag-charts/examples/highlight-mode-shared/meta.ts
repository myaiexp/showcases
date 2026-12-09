// ag-charts example: Shared Highlight Mode
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Shared Highlight Mode',
  summary:
    'With highlight.mode set to shared, hovering one item also highlights the matching item of every other series in the same category. The default single mode highlights only the hovered item.',
  section: 'Interactivity',
  tags: ['highlight.mode', 'shared', 'single'],
  docs: [
    `${D}/series-highlighting/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
