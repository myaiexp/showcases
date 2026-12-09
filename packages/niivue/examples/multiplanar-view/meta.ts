// niivue example: Multiplanar View
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Multiplanar View',
  summary:
    'SLICE_TYPE.MULTIPLANAR shows the axial, coronal and sagittal slices together, plus a 3D render when there is room. It is the default.',
  section: 'Layouts',
  tags: ['setSliceType', 'SLICE_TYPE.MULTIPLANAR'],
  docs: ['repo/packages/docs/docs/layouts.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
