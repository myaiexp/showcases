// giro3d example: Topographic atlas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Topographic atlas',
  summary: 'A map sheet from five ingredients on one Map: hypsometric tints, hillshade, contour lines, a graticule and an aerial photo, each switchable.',
  section: 'Highlights',
  tags: ['ColorMap', 'MapLightingOptions', 'ContourLineOptions', 'GraticuleOptions', 'ElevationLayer'],
  docs: ['repo/src/entities/Map.ts', 'repo/src/core/ColorMap.ts', 'repo/src/core/ContourLineOptions.ts', 'repo/src/core/GraticuleOptions.ts', 'repo/src/entities/MapLightingOptions.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
