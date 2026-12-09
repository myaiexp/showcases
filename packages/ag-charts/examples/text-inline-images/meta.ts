// ag-charts example: Inline Image Segments
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Inline Image Segments',
  summary:
    'An axis label formatter can return an image segment next to text. The icons are small canvas paintings turned into data URLs, and each segment gives width, height, a rounded background fill and a verticalAlign.',
  section: 'Layout & Styling',
  tags: ['type: image', 'width', 'height', 'verticalAlign', 'backgroundFill', 'cornerRadius'],
  docs: [
    `${D}/text/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
