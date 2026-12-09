// ag-charts example: Axis Label Collision Avoidance
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Label Collision Avoidance',
  summary:
    'When labels would overlap, AG Charts wraps, shrinks, rotates or skips them. The toggle turns avoidCollisions off, and the select changes the label length.',
  section: 'Axes',
  tags: ['label.avoidCollisions', 'label.minSpacing'],
  docs: [
    `${D}/axes-labels/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
