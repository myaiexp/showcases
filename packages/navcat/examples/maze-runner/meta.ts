// navcat example: Maze runner
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Maze runner',
  summary:
    'findPath crosses a generated maze: the yellow search-node helper shows every polygon A* opened, the orange tube is the string-pulled path, and a runner sprints it before picking the next random goal.',
  section: 'Highlights',
  tags: ['findPath', 'findRandomPoint', 'createSearchNodesHelper', 'generateSoloNavMesh', 'nodePath.nodes'],
  docs: ['repo/README.md', 'repo/src/query/find-path.ts', 'repo/src/query/nav-mesh-search.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
