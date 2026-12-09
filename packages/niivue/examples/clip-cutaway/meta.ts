// niivue example: Cutaway Clip
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cutaway Clip',
  summary:
    'With isClipPlanesCutaway the clipped region is inverted: instead of cutting away one side of the plane, the volume keeps only the cut-out corner, exposing the interior.',
  section: 'Clip Planes',
  tags: ['isClipPlanesCutaway', 'setClipPlanes', 'drawScene'],
  docs: ['repo/packages/docs/docs/clip.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
