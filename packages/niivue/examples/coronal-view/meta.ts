// niivue example: Coronal View
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Coronal View',
  summary:
    'Coronal slices cut from front to back and show the brain face-on. setSliceType(SLICE_TYPE.CORONAL) shows only this orientation, filling the whole canvas.',
  section: 'Layouts',
  tags: ['setSliceType', 'SLICE_TYPE.CORONAL', 'sliceType'],
  docs: ['repo/packages/docs/docs/layouts.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
