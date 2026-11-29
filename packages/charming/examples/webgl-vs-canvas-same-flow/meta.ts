// charming example: The same flow on Canvas and WebGL
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The same flow on Canvas and WebGL',
  summary:
    'One function appends a frame to whatever flow it is given. It runs on a Canvas renderer (left) and a WebGL renderer (right). The shapes match, but WebGL blends circles and rects additively, so the overlaps glow while Canvas paints over them.',
  section: 'WebGL',
  tags: ['cm.canvas', 'cm.webgl', 'cm.flow', 'additive blending', 'renderer'],
  docs: ['repo/docs/webgl.md', 'repo/docs/why-charming.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
