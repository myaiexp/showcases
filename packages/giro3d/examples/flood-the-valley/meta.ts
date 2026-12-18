// giro3d example: Flood the valley
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flood the valley',
  summary: 'A rising lake: a colour layer limited by elevationRange paints every spot below the water line, and the share of valley under water is counted.',
  section: 'Highlights',
  tags: ['ColorLayer.elevationRange', 'ElevationLayer', 'Instance.add'],
  docs: ['repo/src/core/layer/ColorLayer.ts', 'repo/src/core/ElevationRange.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
