// giro3d example: Filling no-data holes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filling no-data holes',
  summary: 'NoDataOptions.replaceNoData fills transparent holes in a layer from the nearest valid pixels within a search distance.',
  section: 'Color Layers',
  tags: ['NoDataOptions', 'replaceNoData', 'maxSearchDistance'],
  docs: ['repo/src/core/layer/NoDataOptions.ts', 'repo/src/core/layer/Layer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
