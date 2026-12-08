// textmode-js example: Offscreen framebuffer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Offscreen framebuffer',
  summary:
    'Letters and a bouncing ball are drawn once into a half-size framebuffer between begin() and end(), then the finished buffer is drawn onto the layer with image(), rotated and scaled by a slider.',
  section: 'Framebuffers',
  tags: ['createFramebuffer', 'begin', 'end', 'image', 'TextmodeFramebuffer'],
  docs: ['repo/docs/framebuffers.md', 'repo/api/textmode.js/classes/TextmodeFramebuffer/methods/begin.md', 'repo/api/textmode.js/classes/TextmodeFramebuffer/methods/end.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
