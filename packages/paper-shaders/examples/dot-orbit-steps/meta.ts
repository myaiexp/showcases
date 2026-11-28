// Paper Shaders example: Dot Orbit: steps per colour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dot Orbit: steps per colour',
  summary:
    'u_stepsPerColor adds in-between colours: 1 uses only the five base colours, 4 interpolates three extra shades between each pair for a far smoother palette.',
  section: 'Patterns',
  tags: ['dotOrbitFragmentShader', 'ShaderMount', 'u_stepsPerColor'],
  docs: [
    'repo/packages/shaders/src/shaders/dot-orbit.ts',
    'repo/packages/shaders-react/src/shaders/dot-orbit.tsx',
    'repo/docs/src/shader-defs/dot-orbit-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
