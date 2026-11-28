// Paper Shaders example: dispose() and a fresh mount
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'dispose() and remount',
  summary:
    'dispose() is the whole cleanup: it stops the animation loop, deletes textures and the program, loses the WebGL context, disconnects the resize and visibility observers and removes the canvas from the element. The status line counts canvases in the element as the card disposes and remounts metaballs.',
  section: 'ShaderMount',
  tags: ['dispose', 'ShaderMount', 'WEBGL_lose_context', 'metaballsFragmentShader'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/packages/shaders/src/shaders/metaballs.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
