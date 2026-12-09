// ag-charts example: Bar Width Ratio
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Bar Width Ratio',
  summary:
    'With grouped set to false a series spans the whole category and widthRatio scales its bar against that width. A wide pale bar behind a narrow one makes a reference comparison.',
  section: 'Data Elements',
  tags: ['widthRatio', 'grouped'],
  docs: [
    `${D}/bars/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
