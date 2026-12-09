// niivue example: Render View
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Render View',
  summary:
    'setSliceType(SLICE_TYPE.RENDER) shows only the 3D volume rendering, filling the canvas. Drag to turn it; the card turns on its own.',
  section: 'Layouts',
  tags: ['setSliceType', 'SLICE_TYPE.RENDER', 'setRenderAzimuthElevation'],
  docs: ['repo/packages/docs/docs/layouts.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
