// textmode-js example: Shader uniforms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shader uniforms',
  summary:
    'A full-screen shader draws rings around a centre point that follows the mouse. setUniforms() sends the clock, the centre as a vec2, a frequency from a slider and a tint as a vec3 every frame. In cards a scripted mouse moves the centre.',
  section: 'Shaders',
  tags: ['setUniforms', 'createMaterialShader', 'shader', 'mouse', 'rect'],
  docs: ['repo/docs/shaders.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
