// textmode-js example: Video element as a texture
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Video element as a texture',
  summary:
    'A hidden video element plays a stream captured from an animated canvas, and createTexture() wraps the element so image() converts every video frame to characters. This is how any video source, such as a camera, reaches the grid. The tint switch flips charColorMode between sampled and fixed.',
  section: 'Media Sources',
  tags: ['createTexture', 'TextmodeTexture', 'charColorMode', 'charColor', 'image'],
  docs: ['repo/docs/media-sources.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
