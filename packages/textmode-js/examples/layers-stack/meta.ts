// textmode-js example: Stacked layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stacked layers',
  summary:
    'A dotted base layer, a screen-blended layer of rotating asterisks and a layer with an orbiting ring, each drawn by its own callback. Sliders and switches use opacity(), show() and hide() on a layer.',
  section: 'Layers and Compositing',
  tags: ['layers.add', 'layer.draw', 'opacity', 'show', 'hide', 'BLEND_SCREEN'],
  docs: ['repo/docs/layers-and-compositing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
