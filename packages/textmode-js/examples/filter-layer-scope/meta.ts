// textmode-js example: Layer-scoped filters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Layer-scoped filters',
  summary:
    'A colourful base scene has a panel layer above it. The panel is turned grayscale from its draw() callback and inverted from its postDraw() callback, in that order, while the base layer stays untouched. Switches toggle each stage.',
  section: 'Filters',
  tags: ['layer.filter', 'postDraw', 'grayscale', 'invert', 'layers.add'],
  docs: ['repo/docs/filters.md', 'repo/docs/layers-and-compositing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
