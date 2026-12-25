// textmode-js example: Record a GIF
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Record a GIF',
  summary:
    'toGIFBlob() steps the sketch through a run of frames and encodes them as an animated GIF, reporting its progress as it goes. The finished loop plays beside the live sketch. Set the length and frame rate, or cancel halfway.',
  section: 'Exporting',
  tags: ['toGIFBlob', 'saveGIF', 'onProgress', 'signal', 'frameCount'],
  docs: [
    'repo/docs/exporting.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/toGIFBlob.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/saveGIF.md',
    'repo/api/textmode.export.js/type-aliases/GIFExportOptions.md',
    'repo/api/textmode.export.js/type-aliases/GIFExportProgress.md',
  ],
  provenance: 'pure',
  added: '2026-12-25',
});
