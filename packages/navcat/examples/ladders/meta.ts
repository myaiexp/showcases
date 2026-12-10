// navcat example: Ladders
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ladders',
  summary:
    'A ladder is an off-mesh connection that runs straight up a wall. Two of them join the yard to a tower and a platform no step can reach; findPath routes through them, and the walker slows to a climb on those legs.',
  section: 'Off-Mesh Connections',
  tags: ['addOffMeshConnection', 'BIDIRECTIONAL', 'findPath', 'createNavMeshOffMeshConnectionsHelper'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/find-path.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
