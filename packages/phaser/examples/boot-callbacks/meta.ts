// phaser example: Boot callbacks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Boot callbacks',
  summary:
    'callbacks.preBoot and callbacks.postBoot run around the game\'s boot, and the game\'s own READY event fires in between. The scene prints them in the order they happened.',
  section: 'Game Setup',
  tags: ['callbacks.preBoot', 'callbacks.postBoot', 'game.events', 'Core.Events.READY'],
  docs: ['repo/skills/game-setup-and-config/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
