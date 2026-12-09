// niivue example: Volume Render Shaders
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Volume Render Shaders',
  summary:
    'NiiVue picks one of several built-in WebGL2 shaders for the 3D render from the argument of setVolumeRenderIllumination: plain ray casting, matcap lighting, a map of gradient values, or the slice-based shader (negative).',
  section: 'WebGL',
  tags: ['setVolumeRenderIllumination', 'renderShader', 'gradient', 'SLICE_TYPE.RENDER'],
  docs: ['repo/packages/docs/docs/webgl.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
