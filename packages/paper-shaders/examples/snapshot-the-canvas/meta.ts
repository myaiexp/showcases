// Paper Shaders example: reading frames back with preserveDrawingBuffer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Snapshots with context attributes',
  summary:
    'The fourth constructor argument is passed to getContext(\'webgl2\') on top of the mount\'s own defaults (no antialias, depth or stencil). With preserveDrawingBuffer: true, canvasElement.toDataURL() returns the current frame, so a strip of stills fills up as the corners grain gradient moves.',
  section: 'ShaderMount',
  tags: ['webGlContextAttributes', 'preserveDrawingBuffer', 'canvasElement', 'toDataURL', 'grainGradientFragmentShader'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/packages/shaders/src/shaders/grain-gradient.ts',
    'repo/packages/shaders-react/src/shaders/grain-gradient.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
