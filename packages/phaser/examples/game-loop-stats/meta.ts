// phaser example: Game loop stats
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Game loop stats',
  summary:
    'The game\'s TimeStep exposes its measured fps, the smoothed and raw frame deltas and the frame counter. A bar graph draws the last 60 deltas as they arrive.',
  section: 'Game Setup',
  tags: ['game.loop', 'actualFps', 'delta', 'game.getFrame', 'game.getTime'],
  docs: ['repo/skills/game-setup-and-config/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
