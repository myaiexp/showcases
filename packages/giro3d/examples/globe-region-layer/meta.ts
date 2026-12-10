// giro3d example: Globe region layer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Globe region layer',
  summary: 'A valley image in EPSG:3857 metres sits as a second colour layer on a world map in degrees: zoom down from space to find it.',
  section: 'Globe',
  tags: ['Globe', 'ColorLayer', 'StaticImageSource', 'Extent', 'EPSG:3857'],
  docs: ['repo/src/entities/Globe.ts', 'repo/src/sources/StaticImageSource.ts', 'repo/src/core/layer/ColorLayer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
