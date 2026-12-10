// giro3d example: Interpretation: compress to 8 bit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Interpretation: compress to 8 bit',
  summary: 'Interpretation.CompressTo8Bit squeezes float heights between a min and a max into a grey image on a colour layer.',
  section: 'Color Layers',
  tags: ['Interpretation.CompressTo8Bit', 'ColorLayer'],
  docs: ['repo/src/core/layer/Interpretation.ts', 'repo/src/core/layer/ColorLayer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
