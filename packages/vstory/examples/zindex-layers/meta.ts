// VStory example: zIndex layering
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'zIndex layering',
  summary:
    'Five overlapping cards that appear in order from the back one to the front one, then a second round that reverses the order. The stacking never changes because it comes from the zIndex of each character, not from when it appears.',
  section: 'Component characters',
  tags: ['zIndex', 'Rect', 'appear', 'layers', 'startTime'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
