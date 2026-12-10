// crashcat example: Custom Shape: Pyramid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Shape: Pyramid',
  summary:
    "A new convex shape type, a square pyramid, is defined with defineShape on ShapeType.USER_1 and registered with registerShapes; pyramids then fall, pile up and collide with boxes and spheres like any built-in shape.",
  section: 'Custom Shapes',
  tags: ['defineShape', 'registerShapes', 'ShapeType.USER_1', 'ShapeCategory.CONVEX', 'setCollideShapeFn', 'setCastShapeFn', 'setHullSupport', 'castRayVsConvex'],
  docs: ['repo/README.md', 'repo/src/shapes/shapes.ts', 'repo/src/shapes/cylinder.ts', 'repo/src/shapes/convex-hull.ts', 'repo/src/shapes/convex.ts', 'repo/src/register.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
