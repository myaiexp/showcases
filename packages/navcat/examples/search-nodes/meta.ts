// navcat example: The A* explored set
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The A* explored set',
  summary:
    'findNodePath keeps every search node it expanded in nodePath.nodes. createSearchNodesHelper draws them with their parent links over a maze, and the set changes as the goal moves.',
  section: 'Querying',
  tags: ['findNodePath', 'createSearchNodesHelper', 'SearchNodePool'],
  docs: ['repo/src/query/nav-mesh-search.ts', 'repo/three/debug.ts', 'repo/README.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
