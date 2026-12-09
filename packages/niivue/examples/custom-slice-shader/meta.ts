// niivue example: Custom Slice Shader
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Slice Shader',
  summary:
    'setCustomSliceShader replaces the fragment shader that draws every 2D slice. This one posterises the slice into a few flat bands of grey; the slider rebuilds the shader with a new band count.',
  section: 'WebGL',
  tags: ['setCustomSliceShader', 'GLSL', 'fragment shader', 'updateGLVolume'],
  docs: ['repo/packages/docs/docs/webgl.mdx', 'repo/packages/niivue/src/niivue/index.ts', 'repo/packages/niivue/src/shader-srcs.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
