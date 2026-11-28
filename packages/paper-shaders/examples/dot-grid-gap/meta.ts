// Paper Shaders example: Dot Grid: gap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dot Grid: gap',
  summary:
    'u_gapX and u_gapY are the spacing between shapes in pixels. Sweeping both from 8 to 80 pulls the grid from a dense weave to scattered ornaments.',
  section: 'Patterns',
  tags: ['dotGridFragmentShader', 'ShaderMount', 'setUniforms', 'u_gapX', 'u_gapY'],
  docs: [
    'repo/packages/shaders/src/shaders/dot-grid.ts',
    'repo/packages/shaders-react/src/shaders/dot-grid.tsx',
    'repo/docs/src/shader-defs/dot-grid-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
