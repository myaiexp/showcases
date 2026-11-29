// hyperframes example: Trim a video clip
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Trim a video clip',
  summary:
    'A video clip is a <video> with data-start, data-duration and data-media-start: here the same recorded source plays its seconds 1 to 3, then again from its start, and the burned-in seconds show exactly what was trimmed. The clip is recorded in the page with canvas.captureStream() and MediaRecorder, so nothing is downloaded; cards show a still.',
  section: 'Media',
  tags: ['video', 'data-media-start', 'data-start', 'data-duration', 'muted', 'playsinline'],
  docs: [
    'repo/docs/guides/video-components.mdx',
    'repo/docs/reference/html-schema.mdx',
    'repo/docs/guides/media.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
