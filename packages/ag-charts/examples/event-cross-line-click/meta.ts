// ag-charts example: Cross Line Click Events
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Cross Line Click Events',
  summary:
    'Cross lines are clickable. A listener on the cross line itself hears only that line, one on the axis hears every cross line on it, and the chart-level crossLineClick hears all of them. The event reports the id, type and value.',
  section: 'Events',
  tags: ['crossLineClick', 'crossLines', 'listeners', 'crossLineType'],
  docs: [
    `${D}/events/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
