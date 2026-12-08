// pts example: Hull Onion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hull Onion',
  summary:
    'Polygon.convexHull is applied again and again, each time to the Pts left inside, so a drifting cloud is peeled into nested layers. The pointer is one of the Pts.',
  section: 'Op',
  tags: ['Polygon.convexHull', 'Create.distributeRandom'],
  docs: ['repo/guide/md/_0400_Op.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
