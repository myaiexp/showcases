// textmode-js example: Shader glyph plasma
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shader glyph plasma',
  summary:
    'A classic sine plasma computed in a GLSL material shader, which writes each cell’s glyph index and both its colours straight into textmode’s three render targets. JavaScript makes one rect call over the grid and passes time, scale and eight glyph indices looked up from the font as uniforms.',
  section: 'Highlights',
  tags: ['createMaterialShader', 'shader', 'setUniforms', 'resetShader', 'o_character', 'font.characters'],
  docs: ['repo/docs/shaders.md', 'repo/api/textmode.js/classes/Textmodifier/methods/createMaterialShader.md', 'repo/api/textmode.js/namespaces/fonts/classes/TextmodeFont/accessors/characters.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
