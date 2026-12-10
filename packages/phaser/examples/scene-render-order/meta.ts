// phaser example: Scene render order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scene render order',
  summary:
    'Three scenes run side by side, each drawing one card. bringToTop, sendToBack, moveAbove and swapPosition reorder them, and the caption lists the order after each call.',
  section: 'Scenes',
  tags: ['scene.bringToTop', 'scene.sendToBack', 'scene.moveAbove', 'scene.swapPosition', 'scene.getIndex'],
  docs: ['repo/skills/scenes/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
