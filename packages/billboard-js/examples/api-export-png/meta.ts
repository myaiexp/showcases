// billboard-js example: Export the Chart as a PNG
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Export the Chart as a PNG',
  summary:
    'chart.export() renders the chart to an image data URL, shown here as an img beside it; the image updates after each reload.',
  section: 'API',
  tags: ['chart.export', 'exportApi', 'mimeType'],
  docs: [
    'repo/src/Chart/api/export.ts',
    'repo/MODULE_IMPORTS.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
