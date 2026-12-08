// textmode-js example: Framebuffer feedback trails
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Framebuffer feedback trails',
  summary:
    'Two framebuffers ping-pong: each frame the previous result is drawn back into the other buffer, slightly smaller and rotated, and a new glowing dot is added on top, leaving a spiralling trail. A slider sets the zoom of the feedback.',
  section: 'Framebuffers',
  tags: ['createFramebuffer', 'begin', 'end', 'image', 'TextmodeFramebuffer'],
  docs: ['repo/docs/framebuffers.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
