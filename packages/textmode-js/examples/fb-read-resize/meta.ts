// textmode-js example: Read pixels and resize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Read pixels and resize',
  summary:
    'A framebuffer holds a pulsing ellipse and is resized with resize() as a slider changes its cell size. Each frame readPixels() brings the glyph-colour attachment back to the CPU and the caption counts the cells that were drawn.',
  section: 'Framebuffers',
  tags: ['createFramebuffer', 'resize', 'readPixels', 'textures'],
  docs: ['repo/docs/framebuffers.md', 'repo/api/textmode.js/classes/TextmodeFramebuffer/methods/readPixels.md', 'repo/api/textmode.js/classes/TextmodeFramebuffer/methods/resize.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
