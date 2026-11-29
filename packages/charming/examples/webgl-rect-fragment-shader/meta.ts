// charming example: A rect fill as a fragment shader
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A rect fill as a fragment shader',
  summary:
    'A rect\'s fill can be a GLSL function vec4 fill(vec2 coord, vec4 color) that the GPU runs for every pixel inside it, like a fragment shader. Three wave sources drift across the canvas and their interference fringes are coloured with a cosine palette. The coordinate is in device pixels, so sizes are scaled by dpi.',
  section: 'WebGL',
  tags: ['cm.rect', 'fill', 'cm.glsl', 'fill(coord', 'color)', 'fragment shader', 'dpi'],
  docs: ['repo/docs/webgl.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
