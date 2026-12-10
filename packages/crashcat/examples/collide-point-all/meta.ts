// crashcat example: Collide Point: All
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Collide Point: All',
  summary:
    "A probe point moves through three overlapping translucent solids; the all collector returns every body that contains it, which light up, and the probe's size shows the count.",
  section: 'Queries',
  tags: ['collidePoint', 'createAllCollidePointCollector', 'createDefaultCollidePointSettings', 'AllCollidePointCollector.hits'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/query.ts', 'repo/src/collision/collide-point-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
