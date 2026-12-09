// niivue example: Multiple Clip Planes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Multiple Clip Planes',
  summary:
    'setClipPlanes takes a list of [depth, azimuth, elevation] triples, up to six, to cut the render from several sides at once. Press p in the full view to choose which plane the mouse moves.',
  section: 'Clip Planes',
  tags: ['setClipPlanes', 'clip planes', 'cycleClipPlaneHotKey'],
  docs: ['repo/packages/docs/docs/clip.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
