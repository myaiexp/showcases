// Paper Shaders example: scale and rotation uniforms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'scale and rotation',
  summary:
    'Two of the sizing uniforms every shader has: u_scale zooms the graphic (0.01 to 4) and u_rotation turns it in degrees, both about the graphic centre. The static dot grid only renders when they change, so the card turns and zooms it with setUniforms() every frame.',
  section: 'Sizing',
  tags: ['u_scale', 'u_rotation', 'scale', 'rotation', 'dotGridFragmentShader'],
  docs: [
    'repo/packages/shaders/src/shader-sizing.ts',
    'repo/packages/shaders/src/vertex-shader.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
