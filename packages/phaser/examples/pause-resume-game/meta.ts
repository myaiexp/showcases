// phaser example: Pause and resume the game
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pause and resume the game',
  summary:
    'game.pause() stops the whole loop, rendering included, and game.resume() starts it again. The pause and resume events on game.events are what flip the caption.',
  section: 'Game Setup',
  tags: ['game.pause', 'game.resume', 'game.isPaused', 'Core.Events.PAUSE'],
  docs: ['repo/skills/game-setup-and-config/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
