// navcat example: Custom area types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom area types',
  summary:
    'markBoxArea paints a river as area 2 on the compact heightfield, and the polygons keep that id. A QueryFilter whose passFilter reads the node\'s area keeps routes out of the water, so they cross the bridge; switch it off and they wade straight across.',
  section: 'Areas and Filters',
  tags: ['markBoxArea', 'QueryFilter', 'passFilter', 'getNodeByRef', 'findPath', 'erodeWalkableArea'],
  docs: ['repo/README.md', 'repo/src/generate/compact-heightfield.ts', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/find-path.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
