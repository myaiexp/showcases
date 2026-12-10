// phaser example: Filters: Pixelate, Blocky, Quantize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filters: Pixelate, Blocky, Quantize',
  summary:
    'Three ways to crush an image: Pixelate blends colours into big pixels, Blocky keeps the original colours, and Quantize cuts the palette to a few steps.',
  section: 'Filters',
  tags: ['addPixelate', 'addBlocky', 'addQuantize', 'steps'],
  docs: ['repo/skills/filters-and-postfx/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
