// ag-charts example: Energy Mix
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Energy Mix',
  summary:
    'Five stacked area series of electricity output, one per source. normalizedTo: 100 rescales every year to shares of the total, so coal giving way to wind and solar reads as a shift in proportions; turning it off shows absolute output. Smooth interpolation rounds the stack edges.',
  section: 'Highlights',
  tags: ['area', 'stacked', 'normalizedTo', 'interpolation', 'smooth'],
  docs: [`${D}/area-series/index.mdoc`, `${D}/axes-labels/index.mdoc`, `${D}/api-create-update/index.mdoc`],
  provenance: 'pure',
  added: '2026-12-09',
});
