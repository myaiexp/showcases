// Paper Shaders example: offsetX and offsetY
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'offsetX and offsetY',
  summary:
    'The offset uniforms shift the graphic centre horizontally and vertically, from -1 to 1. Positive offsetY moves it up. Drag inside the box to place the smoke ring; the card circles it.',
  section: 'Sizing',
  tags: ['u_offsetX', 'u_offsetY', 'offsetX', 'offsetY', 'setUniforms'],
  docs: [
    'repo/packages/shaders/src/shader-sizing.ts',
    'repo/packages/shaders/src/vertex-shader.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
