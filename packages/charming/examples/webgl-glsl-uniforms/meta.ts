// charming example: Interpolated numbers are uniforms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Interpolated numbers are uniforms',
  summary:
    'A number interpolated into a cm.glsl template becomes a uniform, so changing it every frame, even from a slider, never recompiles the shader. The caption counts the renderer\'s compiled programs and it stays put however the numbers move.',
  section: 'WebGL',
  tags: ['cm.glsl', 'uniform', 'interpolation', 'cm.webgl'],
  docs: ['repo/docs/webgl.md', 'repo/docs/why-charming.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
