// ag-charts example: Downloading a Chart Image
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Downloading a Chart Image',
  summary:
    'download() starts a browser image download of the chart, with options for fileName, width, height and fileFormat. The buttons save the chart as a PNG or as a larger JPEG. The card shows a snapshot taken with getImageDataURL instead.',
  section: 'Chart API',
  tags: ['download', 'DownloadOptions', 'fileName', 'fileFormat', 'width', 'height'],
  docs: [
    `${D}/api-download/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
