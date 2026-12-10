// giro3d example: Cloud intensity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cloud intensity',
  summary: 'A scalar attribute, the laser return intensity, drawn through its own ColorMap whose ramp and lower bound you can change.',
  section: 'Point Clouds',
  tags: ['PointCloud', 'setAttributeColorMap', 'ColorMap', 'Intensity'],
  docs: ['repo/src/entities/PointCloud.ts', 'repo/src/core/ColorMap.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
