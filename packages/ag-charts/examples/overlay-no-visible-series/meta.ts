// ag-charts example: No Visible Series Overlay
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'No Visible Series Overlay',
  summary:
    'When all series are hidden, a message replaces the empty plot. Here the series are switched off and on through their visible option; clicking legend items to hide them all has the same effect.',
  section: 'Layout & Styling',
  tags: ['overlays.noVisibleSeries', 'visible'],
  docs: [
    `${D}/overlays/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
