// billboard-js example: Step: tooltipMatch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Step: tooltipMatch',
  summary:
    'On a step-after chart the tooltip normally snaps to the nearest point. line.step.tooltipMatch makes it follow the step under the cursor.',
  section: 'Line & Spline',
  tags: ['line.step.tooltipMatch', 'chart.tooltip.show'],
  docs: [
    'repo/src/config/Options/shape/line.ts',
    'repo/src/Chart/api/tooltip.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
