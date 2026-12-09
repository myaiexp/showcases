// niivue example: Axial View
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Axial View',
  summary:
    'Axial slices look down from above, the view of a CT or MRI slice-by-slice. Scroll or drag the crosshair to move through the head. setSliceType(SLICE_TYPE.AXIAL) shows only this orientation, filling the whole canvas.',
  section: 'Layouts',
  tags: ['setSliceType', 'SLICE_TYPE.AXIAL', 'sliceType'],
  docs: ['repo/packages/docs/docs/layouts.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
