// phaser example: Filters: Mask With a Game Object
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filters: Mask With a Game Object',
  summary:
    'addMask takes a circle game object as the mask, rendered to a texture each frame. The circle roams over a striped image, and a second copy uses mask.invert to cut the hole instead.',
  section: 'Filters',
  tags: ['addMask', 'invert', 'autoUpdate', 'enableFilters'],
  docs: ['repo/skills/filters-and-postfx/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
