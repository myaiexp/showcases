// ag-charts example: Donut Inner Radius
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Donut Inner Radius',
  summary:
    'A donut series is a pie with a hole. innerRadiusRatio between 0 and 1 sets the hole\'s radius as a share of the outer radius, and a slider grows and shrinks it.',
  section: 'Pie & Donut',
  tags: ['donut', 'innerRadiusRatio', 'calloutLabelKey'],
  docs: [
    `${D}/donut-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
