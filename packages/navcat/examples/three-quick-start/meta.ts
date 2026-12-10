// navcat example: Quick start with navcat/three
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Quick start with navcat/three',
  summary:
    'The README’s three.js snippet: getPositionsAndIndices reads a floor and a box straight from three.js meshes, createNavMeshHelper draws the result, red spheres mark the path points and createSearchNodesHelper shows the A* search.',
  section: 'Getting Started',
  tags: ['getPositionsAndIndices', 'createNavMeshHelper', 'createSearchNodesHelper', 'generateSoloNavMesh', 'findPath'],
  docs: ['repo/README.md', 'repo/docs/snippets/threejs.ts', 'repo/three/get-positions-and-indices.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
