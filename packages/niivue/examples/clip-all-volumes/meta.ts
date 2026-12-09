// niivue example: Clip All Volumes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Clip All Volumes',
  summary:
    'By default a clip plane cuts only the background volume. isClipAllVolumes makes it cut overlays too, so activations inside the head are cut along with the brain.',
  section: 'Clip Planes',
  tags: ['isClipAllVolumes', 'setClipPlane', 'overlay'],
  docs: ['repo/packages/docs/docs/clip.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
