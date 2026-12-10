// giro3d example: Layer ordering
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Layer ordering',
  summary: 'Three overlapping colour layers are reordered with Map.moveLayerUp and moveLayerDown; the one added last is drawn on top.',
  section: 'Color Layers',
  tags: ['Map.moveLayerUp', 'Map.moveLayerDown', 'Map.getIndex'],
  docs: ['repo/src/entities/Map.ts', 'repo/src/core/layer/ColorLayer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
