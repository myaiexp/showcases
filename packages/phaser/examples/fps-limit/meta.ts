// phaser example: FPS limit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'FPS limit',
  summary:
    'fps.limit caps the game loop at 8 frames per second, so the spinner steps instead of gliding while the readout shows the loop\'s measured rate.',
  section: 'Game Setup',
  tags: ['fps.limit', 'fps.target', 'game.loop.actualFps'],
  docs: ['repo/skills/game-setup-and-config/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
