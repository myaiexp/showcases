// ag-charts example: Area Interpolation and Gaps
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Area Interpolation and Gaps',
  summary:
    'An area series takes the same interpolation option as a line, so smooth curves its edge. A null value leaves a gap in the fill, which connectMissingData true closes by joining the points either side.',
  section: 'Area',
  tags: ['area', 'interpolation', 'connectMissingData'],
  docs: [
    `${D}/area-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
