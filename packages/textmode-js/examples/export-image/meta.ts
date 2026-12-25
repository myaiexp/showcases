// textmode-js example: Export as an image
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Export as an image',
  summary:
    'toImageBlob() captures the finished canvas as a PNG, JPG or WebP at any scale. The capture on the right shows its pixel size and file size, so you can weigh formats against each other, then save it or copy it to the clipboard.',
  section: 'Exporting',
  tags: ['toImageBlob', 'saveCanvas', 'copyCanvas', 'format', 'scale'],
  docs: [
    'repo/docs/exporting.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/toImageBlob.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/saveCanvas.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/copyCanvas.md',
    'repo/api/textmode.export.js/type-aliases/ImageExportOptions.md',
  ],
  provenance: 'pure',
  added: '2026-12-25',
});
