// crashcat example: Cast Shape: Any
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cast Shape: Any',
  summary:
    "A cube is swept through a gap between two pillars; the any collector answers only whether something blocks it, and the cube grows and shrinks (through the scale argument) to show when it fits.",
  section: 'Queries',
  tags: ['castShape', 'createAnyCastShapeCollector', 'CastShapeStatus', 'scale'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/query.ts', 'repo/src/collision/cast-shape-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
