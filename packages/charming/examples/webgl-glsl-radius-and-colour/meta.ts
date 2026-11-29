// charming example: GLSL radius and colour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'GLSL radius and colour',
  summary:
    'GLSL attributes mix with ordinary ones. The grid positions are plain JavaScript arrays, while the radius (a float) and the fill (a vec4) are GLSL functions of the circle\'s index, so a travelling wave of size and colour is evaluated on the GPU.',
  section: 'WebGL',
  tags: ['cm.glsl', 'r', 'fill', 'vec4', 'cm.circle', 'cm.webgl'],
  docs: ['repo/docs/webgl.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
