// niivue example: CT Cutaway
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CT Cutaway',
  summary:
    'A CT head rendered with a cutaway clip plane: the bone shell is cut open to show the skull\'s interior, with the render lit by the matcap.',
  section: 'Volume Rendering',
  tags: ['isClipPlanesCutaway', 'setClipPlanes', 'ct_bones', 'setVolumeRenderIllumination'],
  docs: ['repo/packages/docs/docs/ct.mdx', 'repo/packages/docs/docs/clip.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
