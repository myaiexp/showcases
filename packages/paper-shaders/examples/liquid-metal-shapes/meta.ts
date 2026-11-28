// Paper Shaders example: Liquid Metal: shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Liquid Metal: shapes',
  summary:
    'Without an image (u_isImage false) the shader draws one of its built-in shapes, chosen by the shape option and mapped through LiquidMetalShapes as the React wrapper does. Three boxes show circle, daisy and metaballs; diamond and none are in each box select.',
  section: 'Shapes & light',
  tags: ['liquidMetalFragmentShader', 'ShaderMount', 'setUniforms', 'u_shape'],
  docs: [
    'repo/packages/shaders/src/shaders/liquid-metal.ts',
    'repo/packages/shaders-react/src/shaders/liquid-metal.tsx',
    'repo/docs/src/shader-defs/liquid-metal-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
