// ag-charts example: Grouped Category Axis
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Grouped Category Axis',
  summary:
    'When xKey points at an array of strings, a grouped-category axis nests the labels as region, country and city. depthOptions styles each level, here bolding the middle level and shrinking the outer one.',
  section: 'Axes',
  tags: ['grouped-category', 'depthOptions'],
  docs: [
    `${D}/axes-types/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
