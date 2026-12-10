// navcat example: Merge positions and indices
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Merge positions and indices',
  summary:
    'A grid of floor pieces, each its own mesh, is merged by mergePositionsAndIndices into one position and index list that shares the corners the pieces have in common; the readout counts vertices before and after, and generateSoloNavMesh builds the navmesh from the merged input.',
  section: 'Post-Processing',
  tags: ['mergePositionsAndIndices', 'getPositionsAndIndices', 'generateSoloNavMesh'],
  docs: ['repo/blocks/geometry/merge-positions-and-indices.ts', 'repo/three/get-positions-and-indices.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
