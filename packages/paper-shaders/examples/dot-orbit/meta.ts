// Paper Shaders example: Dot Orbit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dot Orbit',
  summary:
    'Dots in a grid, each orbiting its own cell, coloured from a palette. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Patterns',
  tags: ['dotOrbitFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colors', 'u_colorsCount', 'u_size', 'u_sizeRange', 'u_spreading', 'u_stepsPerColor'],
  docs: [
    'repo/packages/shaders/src/shaders/dot-orbit.ts',
    'repo/packages/shaders-react/src/shaders/dot-orbit.tsx',
    'repo/docs/src/shader-defs/dot-orbit-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
