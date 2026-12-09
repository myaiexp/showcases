// ag-charts example: Axis Band Alignment
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Band Alignment',
  summary:
    'With fixed-width bars, bandAlignment decides where the bands sit along a category axis: justify, start, center or end. The select changes the alignment.',
  section: 'Axes',
  tags: ['bandAlignment', 'width'],
  docs: [
    `${D}/axes-position/index.mdoc`,
    `${D}/bars/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
