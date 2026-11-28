// Paper Shaders example: setSpeed forwards, stopped and backwards
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Speed, pause and reverse',
  summary:
    'setSpeed() scales how fast shader time runs. 1 is real time, 0 stops the requestAnimationFrame loop entirely so a still shader costs nothing, and negative values run the animation backwards. The card plays normal, fast, stopped and reversed in turn.',
  section: 'ShaderMount',
  tags: ['setSpeed', 'speed', 'swirlFragmentShader', 'requestAnimationFrame'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shaders/swirl.ts',
    'repo/packages/shaders-react/src/shaders/swirl.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
