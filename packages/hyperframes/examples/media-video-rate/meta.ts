// hyperframes example: Video playback rate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Video playback rate',
  summary:
    'The same recorded clip plays three times beside itself with data-playback-rate 0.5, no attribute and 2. The burned-in source seconds advance at half, normal and double speed, and the multiplier is clamped to 0.1 to 10. Cards show a still.',
  section: 'Media',
  tags: ['data-playback-rate', 'video', 'speed', 'data-duration'],
  docs: [
    'repo/docs/reference/html-schema.mdx',
    'repo/docs/reference/speed-ramps.mdx',
    'repo/docs/guides/video-components.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
