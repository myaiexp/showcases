// navcat example: World transforms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'World transforms',
  summary:
    'getPositionsAndIndices bakes each mesh\'s world transform into the navmesh input, so rotated, scaled and parented meshes land where they are drawn. A gate swings on a pivot group and a crate is scaled; the navmesh is regenerated round them each time.',
  section: 'navcat/three',
  tags: ['getPositionsAndIndices', 'generateSoloNavMesh', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/three/get-positions-and-indices.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
