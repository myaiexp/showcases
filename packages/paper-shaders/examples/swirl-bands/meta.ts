// Paper Shaders example: Swirl: bands
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Swirl: bands',
  summary:
    'u_bandCount is the number of colour bands, from 0 (concentric ripples) up to 15. Four counts with the same colours and twist.',
  section: 'Patterns',
  tags: ['swirlFragmentShader', 'ShaderMount', 'u_bandCount'],
  docs: [
    'repo/packages/shaders/src/shaders/swirl.ts',
    'repo/packages/shaders-react/src/shaders/swirl.tsx',
    'repo/docs/src/shader-defs/swirl-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
