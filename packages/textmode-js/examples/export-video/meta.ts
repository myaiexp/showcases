// textmode-js example: Record a video
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Record a video',
  summary:
    'toVideoBlob() captures the sketch frame by frame and encodes it with the browser’s own video encoder, as WebM or MP4. The clip plays on the right when it is done, with the codec and size it ended up with.',
  section: 'Exporting',
  tags: ['toVideoBlob', 'saveVideo', 'format', 'quality', 'onProgress'],
  docs: [
    'repo/docs/exporting.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/toVideoBlob.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/saveVideo.md',
    'repo/api/textmode.export.js/type-aliases/VideoExportOptions.md',
    'repo/api/textmode.export.js/type-aliases/VideoExportProgress.md',
  ],
  provenance: 'pure',
  added: '2026-12-25',
});
