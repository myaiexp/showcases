// Paper Shaders example: the frame argument freezes a moment
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'frame: a deterministic start',
  summary:
    'frame is the starting point of shader time in milliseconds. Three stopped mounts (speed 0) of the warp shader with frames 0, 4000 and 12000 show three fixed, repeatable moments of the same animation; the card advances all three with setFrame().',
  section: 'ShaderMount',
  tags: ['frame', 'speed', 'setFrame', 'warpFragmentShader', 'WarpPatterns'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shaders/warp.ts',
    'repo/packages/shaders-react/src/shaders/warp.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
