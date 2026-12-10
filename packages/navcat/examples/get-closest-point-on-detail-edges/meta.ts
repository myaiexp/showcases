// navcat example: Detail edges and boundaries
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Detail edges and boundaries',
  summary:
    'A probe circles inside the largest polygon of a plaza. getClosestPointOnDetailEdges finds the nearest detail-mesh edge; with onlyBoundary it skips the interior triangulation and only the polygon border counts.',
  section: 'Advanced APIs',
  tags: ['getClosestPointOnDetailEdges', 'onlyBoundary', 'getTileAndPolyByRef', 'detailMeshes'],
  docs: ['repo/README.md', 'repo/src/query/detail-mesh.ts', 'repo/src/query/nav-mesh-api.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
