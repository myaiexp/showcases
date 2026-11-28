// Paper Shaders example: Dot Grid: random ranges
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dot Grid: random ranges',
  summary:
    'u_sizeRange randomises each shape size and u_opacityRange its opacity, both seeded per cell so the grid holds still.',
  section: 'Patterns',
  tags: ['dotGridFragmentShader', 'ShaderMount', 'u_sizeRange', 'u_opacityRange'],
  docs: [
    'repo/packages/shaders/src/shaders/dot-grid.ts',
    'repo/packages/shaders-react/src/shaders/dot-grid.tsx',
    'repo/docs/src/shader-defs/dot-grid-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
