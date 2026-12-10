// phaser example: Change the game size under FIT
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Change the game size under FIT',
  summary:
    'scale.setGameSize changes the game\'s own resolution at run time. Under FIT the canvas keeps fitting its box, so a wide and a tall game letterbox differently, and the scene re-lays out on the resize event.',
  section: 'Scale',
  tags: ['scale.setGameSize', 'scale.on resize', 'Scale.FIT', 'gameSize', 'displaySize'],
  docs: ['repo/skills/scale-and-responsive/SKILL.md', 'repo/skills/game-setup-and-config/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
