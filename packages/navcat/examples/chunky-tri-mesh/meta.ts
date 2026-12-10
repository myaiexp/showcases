// navcat example: Chunky triangle mesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chunky triangle mesh',
  summary:
    'chunkyTriMesh.create sorts a level\'s triangles into spatial chunks. getChunksOverlappingRect names the chunks a rectangle touches (yellow) and getTrianglesInRect returns their triangles (orange): how the tiled generator finds each tile\'s geometry without testing every triangle.',
  section: 'Post-Processing',
  tags: ['chunkyTriMesh.create', 'getChunksOverlappingRect', 'getTrianglesInRect', 'getPositionsAndIndices'],
  docs: ['repo/blocks/geometry/chunky-tri-mesh.ts', 'repo/blocks/generators/generate-tiled-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
