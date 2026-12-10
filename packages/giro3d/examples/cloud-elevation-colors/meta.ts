// giro3d example: Cloud elevation colours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cloud elevation colours',
  summary: 'A PointCloud with no active attribute is coloured by height: an elevationColorMap turns metres into a ramp you can swap and stretch.',
  section: 'Point Clouds',
  tags: ['PointCloud', 'elevationColorMap', 'ColorMap', 'ColorMapMode', 'setActiveAttributes'],
  docs: ['repo/src/entities/PointCloud.ts', 'repo/src/core/ColorMap.ts', 'repo/src/core/ColorMapMode.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
