// phaser example: Filters: Internal vs External
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filters: Internal vs External',
  summary:
    'Two identical rotating images get the same horizontal-only blur. The internal blur turns with the image; the external blur stays aligned to the screen.',
  section: 'Filters',
  tags: ['filters.internal', 'filters.external', 'addBlur', 'rotation'],
  docs: ['repo/skills/filters-and-postfx/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
