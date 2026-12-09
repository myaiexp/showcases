// ag-charts example: Chart Image Data URL
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Chart Image Data URL',
  summary:
    'getImageDataURL() returns a base64 image of the chart. A button copies the current chart into an img element beside it at a smaller size, and the card refreshes the picture as the data changes.',
  section: 'Chart API',
  tags: ['getImageDataURL', 'ImageDataUrlOptions', 'fileFormat', 'img'],
  docs: [
    `${D}/api-download/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
