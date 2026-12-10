// phaser example: Filters: Colour Matrix Presets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filters: Colour Matrix Presets',
  summary:
    'One image cycles through ColorMatrix presets (sepia, grayscale, negative, hue shift, kodachrome and more) every 1.2 seconds, reset between each.',
  section: 'Filters',
  tags: ['addColorMatrix', 'colorMatrix.sepia', 'colorMatrix.hue', 'colorMatrix.negative', 'reset'],
  docs: ['repo/skills/filters-and-postfx/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
