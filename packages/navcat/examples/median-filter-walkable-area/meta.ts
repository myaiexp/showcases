// navcat example: Median filter for areas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Median filter for areas',
  summary:
    'Painted areas can pick up single-voxel specks. medianFilterWalkableArea gives each span the median area of its neighbours, so specks vanish and the solid patch keeps its shape; toggle it on the speckled floor.',
  section: 'Generation Pipeline',
  tags: ['medianFilterWalkableArea', 'markBoxArea', 'createCompactHeightfieldSolidHelper'],
  docs: ['repo/src/generate/compact-heightfield.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
