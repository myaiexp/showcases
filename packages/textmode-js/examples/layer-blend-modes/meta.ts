// textmode-js example: Layer blend modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Layer blend modes',
  summary:
    'A layer with a glowing ellipse is blended over a colour-gradient base using any of the fourteen LayerBlendMode values, picked from a menu. Cards step through the modes; the caption names the t.BLEND_ constant in use.',
  section: 'Layers and Compositing',
  tags: ['layers.add', 'blendMode', 'BLEND_NORMAL', 'BLEND_MULTIPLY', 'BLEND_DIFFERENCE', 'LayerBlendMode'],
  docs: ['repo/docs/layers-and-compositing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
