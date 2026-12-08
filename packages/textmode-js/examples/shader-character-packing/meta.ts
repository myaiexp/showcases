// textmode-js example: Packing glyph data in a shader
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Packing glyph data in a shader',
  summary:
    'A shader writes the character attachment by hand: the glyph index split over red and green, flip and invert flags as bits in blue, and a rotation in alpha. A slider picks the glyph, switches set the flag bits and another slider spreads the rotation across the grid.',
  section: 'Shaders',
  tags: ['createMaterialShader', 'setUniforms', 'o_character', 'glyph packing'],
  docs: ['repo/docs/shaders.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
