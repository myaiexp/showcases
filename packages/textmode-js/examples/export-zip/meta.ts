// textmode-js example: Export a frame sequence
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Export a frame sequence',
  summary:
    'toZipBlob() captures a run of frames as separate files in one ZIP archive, ready for an editor. Pick PNG, SVG or text frames and watch the archive fill up; the same frames always come out the same.',
  section: 'Exporting',
  tags: ['toZipBlob', 'saveZip', 'frameOptions', 'ZIPExportProgress'],
  docs: [
    'repo/docs/exporting.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/toZipBlob.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/saveZip.md',
    'repo/api/textmode.export.js/type-aliases/ZIPExportOptions.md',
    'repo/api/textmode.export.js/interfaces/ZIPExportProgress.md',
  ],
  provenance: 'pure',
  added: '2026-12-25',
});
