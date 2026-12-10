// giro3d example: Shape hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shape hooks',
  summary: 'beforeRemovePoint refuses a removal and afterUpdatePoint makes one end of a segment follow the other\'s height.',
  section: 'Shapes and Measurement',
  tags: ['Shape', 'beforeRemovePoint', 'afterUpdatePoint', 'PreHook', 'PostHook', 'updatePoint'],
  docs: ['repo/src/entities/Shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
