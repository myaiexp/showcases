// navcat example: Heights from the detail mesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Heights from the detail mesh',
  summary:
    'Balls are dropped over rolling terrain. For each, getTileAndPolyByRef finds the polygon and getPolyHeight reads the detail-mesh height at that x and z, which is where the ball comes to rest.',
  section: 'Advanced APIs',
  tags: ['getPolyHeight', 'getTileAndPolyByRef', 'findNearestPoly', 'createGetPolyHeightResult'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/detail-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
