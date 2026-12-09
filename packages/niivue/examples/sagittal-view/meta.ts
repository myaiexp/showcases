// niivue example: Sagittal View
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sagittal View',
  summary:
    'Sagittal slices cut from side to side and give the profile of the head. setSliceType(SLICE_TYPE.SAGITTAL) shows only this orientation, filling the whole canvas.',
  section: 'Layouts',
  tags: ['setSliceType', 'SLICE_TYPE.SAGITTAL', 'sliceType'],
  docs: ['repo/packages/docs/docs/layouts.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
