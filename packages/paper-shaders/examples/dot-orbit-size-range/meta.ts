// Paper Shaders example: Dot Orbit: size range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dot Orbit: size range',
  summary:
    'u_sizeRange gives every dot a random size up to u_size: 0 keeps them uniform, 1 mixes tiny and full-size dots.',
  section: 'Patterns',
  tags: ['dotOrbitFragmentShader', 'ShaderMount', 'u_size', 'u_sizeRange'],
  docs: [
    'repo/packages/shaders/src/shaders/dot-orbit.ts',
    'repo/packages/shaders-react/src/shaders/dot-orbit.tsx',
    'repo/docs/src/shader-defs/dot-orbit-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
