// giro3d example: Resolution factor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Resolution factor',
  summary: 'A layer\'s resolutionFactor scales the textures it generates: fine grid lines blur at a fraction and sharpen at twice the tile pixel size.',
  section: 'Color Layers',
  tags: ['resolutionFactor', 'ColorLayer'],
  docs: ['repo/src/core/layer/Layer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
