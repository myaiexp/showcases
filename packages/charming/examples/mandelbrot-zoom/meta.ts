// charming example: Mandelbrot zoom in GLSL
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mandelbrot zoom in GLSL',
  summary:
    "A slow zoom in and out of the Mandelbrot set's Seahorse Valley. One cm.rect fills the canvas and its fill is a cm.glsl function of the pixel coordinate: the escape-time loop runs on the GPU for every pixel, the zoom factor and iteration count are interpolated uniforms (the loop keeps a constant bound and breaks on the uniform, as GLSL ES requires), and the colour comes from another GLSL function interpolated into the fill.",
  section: 'Highlights',
  tags: ['cm.webgl', 'cm.glsl', 'cm.rect', 'fill(coord, color)', 'uniforms'],
  docs: ['repo/docs/webgl.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
