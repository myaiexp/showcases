// ag-charts example: Portfolio Donuts
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Portfolio Donuts',
  summary:
    "Two donut series in one chart: outerRadiusRatio and innerRadiusRatio nest last year's allocation as a thin outer ring around this year's thick one. innerLabels write the total in the hole, sector labels show each amount, and a shared legendItemKey makes one legend item toggle both rings.",
  section: 'Highlights',
  tags: ['donut', 'innerRadiusRatio', 'outerRadiusRatio', 'innerLabels', 'innerCircle', 'legendItemKey', 'sectorLabel'],
  docs: [`${D}/donut-series/index.mdoc`, `${D}/pie-series/index.mdoc`, `${D}/api-create-update/index.mdoc`],
  provenance: 'pure',
  added: '2026-12-09',
});
