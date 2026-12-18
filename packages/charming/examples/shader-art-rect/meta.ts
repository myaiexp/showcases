// charming example: Shader art in a rect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shader art in a rect',
  summary:
    "Shader art without a shader program: a single cm.rect covers the canvas and its fill is a cm.glsl function of the pixel's coordinate, which the WebGL renderer runs as the fragment shader. Fractal rings repeat with fract(), glow with pow(0.01 / d) and take their colour from a cosine palette that is itself a GLSL function interpolated into the fill.",
  section: 'Highlights',
  tags: ['cm.webgl', 'cm.glsl', 'cm.rect', 'fill(coord, color)', 'GLSL function interpolation'],
  docs: ['repo/docs/webgl.md', 'repo/docs/index.md', 'repo/docs/why-charming.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
