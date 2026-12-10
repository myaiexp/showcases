// phaser example: Arcade: Overlap and Collect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arcade: Overlap and Collect',
  summary:
    'A collector steers toward the nearest coin with physics.closest and moveToObject. physics.add.overlap calls back on contact and disableBody removes the coin, which respawns later.',
  section: 'Arcade Physics',
  tags: ['physics.add.overlap', 'physics.closest', 'physics.moveToObject', 'disableBody', 'enableBody'],
  docs: ['repo/skills/physics-arcade/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
