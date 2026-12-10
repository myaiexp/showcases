// giro3d example: Colour map on a colour layer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour map on a colour layer',
  summary: 'A ColorLayer over an elevation source, coloured by a ColorMap whose range is changed live.',
  section: 'Color Layers',
  tags: ['ColorMap', 'ColorMapMode.Elevation', 'LayerOptions.colorMap'],
  docs: ['repo/src/core/ColorMap.ts', 'repo/src/core/ColorMapMode.ts', 'repo/src/core/layer/Layer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
