// navcat example: Bidirectional connection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bidirectional connection',
  summary:
    'One addOffMeshConnection with direction BIDIRECTIONAL bridges the gap between two platforms. findPath succeeds both ways across it: an orange route west to east, a cyan one back, and a walker travels them in turn.',
  section: 'Off-Mesh Connections',
  tags: ['addOffMeshConnection', 'OffMeshConnectionDirection', 'BIDIRECTIONAL', 'findPath', 'createNavMeshOffMeshConnectionsHelper'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/nav-mesh.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
