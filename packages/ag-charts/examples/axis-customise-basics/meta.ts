// ag-charts example: Customising Axes
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Customising Axes',
  summary:
    'The axes option is a dictionary keyed x and y. Here the x axis gets a larger label fontSize and the y axis a title, and every other axis option keeps its default.',
  section: 'Axes',
  tags: ['axes', 'type', 'label.fontSize', 'title'],
  docs: [
    `${D}/axes-configuration/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
