// phaser example: Depth and display list order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Depth and display list order',
  summary:
    'Two stacks of overlapping cards reorder in different ways. The left one rotates through setToTop, moving cards in the display list. The right one reassigns depth values with setDepth.',
  section: 'Sprites and Images',
  tags: ['setDepth', 'setToTop', 'setToBack', 'setAbove', 'setBelow'],
  docs: ['repo/skills/sprites-and-images/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
