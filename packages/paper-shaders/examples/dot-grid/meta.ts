// Paper Shaders example: Dot Grid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dot Grid',
  summary:
    'A static grid of circles, diamonds, squares or triangles, with stroke and random size and opacity. The 4 presets the React package ships are one setUniforms() call each; the panel edits every documented parameter live, and a card turns the still picture slowly.',
  section: 'Patterns',
  tags: ['dotGridFragmentShader', 'ShaderMount', 'setUniforms', 'u_colorBack', 'u_colorFill', 'u_colorStroke', 'u_dotSize', 'u_gapX', 'u_gapY', 'u_strokeWidth', 'u_sizeRange', 'u_opacityRange', 'u_shape', 'DotGridShapes'],
  docs: [
    'repo/packages/shaders/src/shaders/dot-grid.ts',
    'repo/packages/shaders-react/src/shaders/dot-grid.tsx',
    'repo/docs/src/shader-defs/dot-grid-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
