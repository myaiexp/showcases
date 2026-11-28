// g2 example: stackEnter: layers appear in turn
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "stackEnter: layers appear in turn",
  summary:
    'Stacked bars whose layers drop in one after the other, bottom to top. stackEnter staggers the enter animation of the stack; duration sets the whole sequence.',
  section: "Transform",
  tags: ['stackEnter', 'groupBy', 'duration', 'enterDuration', 'series'],
  docs: [
    'repo/site/docs/manual/core/transform/stackEnter.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
