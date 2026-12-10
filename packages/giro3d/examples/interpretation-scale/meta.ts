// giro3d example: Interpretation: scale to min and max
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Interpretation: scale to min and max',
  summary: 'An 8-bit grey picture becomes terrain when Interpretation.ScaleToMinMax says which height black and white stand for.',
  section: 'Color Layers',
  tags: ['Interpretation.ScaleToMinMax', 'ElevationLayer', 'StaticImageSource'],
  docs: ['repo/src/core/layer/Interpretation.ts', 'repo/src/core/layer/ElevationLayer.ts', 'repo/src/sources/StaticImageSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
