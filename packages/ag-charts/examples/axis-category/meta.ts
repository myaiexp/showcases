// ag-charts example: Category Axis
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Category Axis',
  summary:
    'A category axis gives each distinct value an evenly spaced band with its own label and tick, whatever the value. It is the default x axis for string data.',
  section: 'Axes',
  tags: ['type: \'category\''],
  docs: [
    `${D}/axes-types/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
