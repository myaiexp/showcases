// navcat example: Off-mesh connections helper
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Off-mesh connections helper',
  summary:
    'createNavMeshOffMeshConnectionsHelper draws every connection on a navmesh: a gold arc, a ring of the connection\'s radius at each end, and for a START_TO_END one an arrow and a red end ring. The slider and direction change the connections and the helper is rebuilt.',
  section: 'Off-Mesh Connections',
  tags: ['createNavMeshOffMeshConnectionsHelper', 'addOffMeshConnection', 'OffMeshConnectionDirection', 'radius'],
  docs: ['repo/README.md', 'repo/src/debug.ts', 'repo/src/query/nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
