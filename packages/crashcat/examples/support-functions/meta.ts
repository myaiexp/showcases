// crashcat example: Support Functions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Support Functions',
  summary:
    "Five convex shapes each get a Support filled by setBoxSupport, setSphereSupport, setCapsuleSupport, setCylinderSupport and setHullSupport; getSupport finds the point furthest along a direction that sweeps around, shown as a dot with the direction arrow.",
  section: 'Collision Algorithms',
  tags: ['getSupport', 'createSupport', 'setBoxSupport', 'setSphereSupport', 'setCapsuleSupport', 'setCylinderSupport', 'setHullSupport', 'SupportFunctionMode'],
  docs: ['repo/README.md', 'repo/src/collision/support.ts', 'repo/src/shapes/shapes.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
