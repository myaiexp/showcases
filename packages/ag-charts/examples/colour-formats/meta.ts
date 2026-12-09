// ag-charts example: Colour Formats
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Colour Formats',
  summary:
    'One bar series per colour format, each with a fill written in a different CSS syntax: a hex value, an rgba value with alpha, an hsl value and a CSS colour name. Any CSS colour string is accepted wherever a colour is set.',
  section: 'Layout & Styling',
  tags: ['fill', 'hex', 'rgba', 'hsl', 'named colour'],
  docs: [
    `${D}/colours/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
