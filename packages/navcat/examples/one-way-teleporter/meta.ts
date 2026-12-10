// navcat example: One-way teleporter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One-way teleporter',
  summary:
    'A connection with direction START_TO_END can only be crossed one way. The route over it is complete, while the route back comes out partial and stops short, which findPath reports through the PARTIAL_PATH flag rather than as a failure.',
  section: 'Off-Mesh Connections',
  tags: ['addOffMeshConnection', 'START_TO_END', 'FindNodePathResultFlags', 'PARTIAL_PATH', 'findPath'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/nav-mesh.ts', 'repo/src/query/find-path.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
