// crashcat example: Collide Shape vs Shape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Collide Shape vs Shape',
  summary:
    "A box drifts through a spinning cylinder; collideShapeVsShape reports the penetration depth, the two contact points and the axis that separates them, and with a separation distance it starts reporting just before they touch.",
  section: 'Queries',
  tags: ['collideShapeVsShape', 'createClosestCollideShapeCollector', 'createDefaultCollideShapeSettings', 'CollideShapeSettings.maxSeparationDistance'],
  docs: ['repo/README.md', 'repo/src/collision/narrowphase.ts', 'repo/src/collision/collide-shape-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
