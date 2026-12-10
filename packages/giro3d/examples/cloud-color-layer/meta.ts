// giro3d example: Cloud colour layer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cloud colour layer',
  summary: 'Points coloured by a ColorLayer instead of their own colours: an aerial image is draped over the scan.',
  section: 'Point Clouds',
  tags: ['PointCloud', 'setColorLayer', 'setColoringMode', 'ColorLayer', 'StaticImageSource'],
  docs: ['repo/src/entities/PointCloud.ts', 'repo/src/core/layer/ColorLayer.ts', 'repo/src/sources/StaticImageSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
