// giro3d example: Interpretation: negate values
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Interpretation: negate values',
  summary: 'withNegatedValues reads positive numbers as depths instead of heights, so the relief turns upside down.',
  section: 'Color Layers',
  tags: ['Interpretation.withNegatedValues', 'negateValues'],
  docs: ['repo/src/core/layer/Interpretation.ts', 'repo/src/core/layer/ElevationLayer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
