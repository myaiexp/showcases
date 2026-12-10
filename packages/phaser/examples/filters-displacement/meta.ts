// phaser example: Filters: Displacement Map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filters: Displacement Map',
  summary:
    'addDisplacement warps an image by the red and green values of a map texture. A noise map is drawn on a canvas, and the filter x and y strengths sway back and forth.',
  section: 'Filters',
  tags: ['addDisplacement', 'x', 'y', 'textures.createCanvas'],
  docs: ['repo/skills/filters-and-postfx/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
