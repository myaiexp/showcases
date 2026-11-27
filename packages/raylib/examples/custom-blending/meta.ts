// raylib example: Custom blending
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom blending',
  summary: 'Three draggable discs of light or ink mixed under eight blend recipes, each set with rlSetBlendFactors or rlSetBlendFactorsSeparate, with a live swatch of every recipe beside the main mix.',
  section: 'rlgl',
  tags: ['rlSetBlendFactors', 'rlSetBlendFactorsSeparate', 'BLEND_CUSTOM', 'BLEND_CUSTOM_SEPARATE', 'RL_FUNC_REVERSE_SUBTRACT', 'BeginScissorMode', 'DrawCircleGradient'],
  docs: ['repo/src/raylib.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
