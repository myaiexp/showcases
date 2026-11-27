// raylib example: 2D lights
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: '2D lights',
  summary: 'Top-down lighting without a lighting engine: each light draws a radial gradient into its own render texture, black shadow quads are extruded from every crate edge, and the results are added into one light map that multiplies the scene. One light follows the mouse.',
  section: 'Shaders',
  tags: ['LoadRenderTexture', 'BeginTextureMode', 'BeginBlendMode', 'BLEND_ADDITIVE', 'BLEND_MULTIPLIED', 'DrawTriangle', 'GenImageGradientRadial'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
