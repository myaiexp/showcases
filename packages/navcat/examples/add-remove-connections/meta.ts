// navcat example: Add and remove connections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Add and remove connections',
  summary:
    'Off-mesh connections are added to and removed from a finished navmesh without regenerating anything. isOffMeshConnectionConnected tells whether each found a polygon at both ends; the last hop floats over the void and stays disconnected, and the route across the islands appears once its chain is complete.',
  section: 'Off-Mesh Connections',
  tags: ['addOffMeshConnection', 'removeOffMeshConnection', 'isOffMeshConnectionConnected', 'findPath'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
