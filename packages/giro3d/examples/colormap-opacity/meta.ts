// giro3d example: Colour map opacity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour map opacity',
  summary: 'ColorMap opacities make part of the gradient transparent, so low ground fades out to the map background and only the highest ground is fully coloured.',
  section: 'Elevation and Terrain',
  tags: ['ColorMap.opacity', 'ColorMap options.opacities'],
  docs: ['repo/src/core/ColorMap.ts', 'repo/src/core/layer/ElevationLayer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
