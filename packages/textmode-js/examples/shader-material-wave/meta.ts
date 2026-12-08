// textmode-js example: Material shader waves
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Material shader waves',
  summary:
    'A sphere is drawn with a custom GLSL material shader that turns a sine wave across the surface into glyph indices and a colour gradient. createMaterialShader() compiles the source, shader() activates it, setUniform() feeds the clock and resetShader() returns to normal drawing.',
  section: 'Shaders',
  tags: ['createMaterialShader', 'shader', 'setUniform', 'resetShader', 'sphere'],
  docs: ['repo/docs/shaders.md', 'repo/api/textmode.js/classes/Textmodifier/methods/createMaterialShader.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
