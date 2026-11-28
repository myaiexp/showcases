// Paper Shaders example: Dot Orbit: spreading
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dot Orbit: spreading',
  summary:
    'u_spreading is the maximum orbit distance of each dot: at 0 the dots stand still on the grid, at 1 they sweep their whole cell.',
  section: 'Patterns',
  tags: ['dotOrbitFragmentShader', 'ShaderMount', 'setUniforms', 'u_spreading'],
  docs: [
    'repo/packages/shaders/src/shaders/dot-orbit.ts',
    'repo/packages/shaders-react/src/shaders/dot-orbit.tsx',
    'repo/docs/src/shader-defs/dot-orbit-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
