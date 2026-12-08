// textmode-js example: Reordering layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Reordering layers',
  summary:
    'Three overlapping panels labelled A, B and C live in three layers. Buttons call swap(), move() and remove() on the layer manager, and the caption lists the stacking order from bottom to top.',
  section: 'Layers and Compositing',
  tags: ['layers.swap', 'layers.move', 'layers.remove', 'layers.all'],
  docs: ['repo/docs/layers-and-compositing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
