// navcat example: Connection attachments
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Connection attachments',
  summary:
    'When an off-mesh connection links up, navMesh.offMeshConnectionAttachments records the start and end polygon nodes it attached to. Picking a connection lights those two polygons with createNavMeshPolyHelper.',
  section: 'Off-Mesh Connections',
  tags: ['offMeshConnectionAttachments', 'startPolyNode', 'endPolyNode', 'createNavMeshPolyHelper', 'addOffMeshConnection'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
