// Paper Shaders example: Swirl: twist
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Swirl: twist',
  summary:
    'u_twist is the vortex power: 0 gives straight sectors fanning out of the centre, 1 winds them into a tight spiral.',
  section: 'Patterns',
  tags: ['swirlFragmentShader', 'ShaderMount', 'setUniforms', 'u_twist', 'u_center'],
  docs: [
    'repo/packages/shaders/src/shaders/swirl.ts',
    'repo/packages/shaders-react/src/shaders/swirl.tsx',
    'repo/docs/src/shader-defs/swirl-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
