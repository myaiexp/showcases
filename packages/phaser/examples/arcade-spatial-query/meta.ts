// phaser example: Arcade: overlapCirc Spatial Query
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arcade: overlapCirc Spatial Query',
  summary:
    'physics.overlapCirc returns every body inside a circle around the pointer. The bodies it finds are tinted each frame, so the circle works as a live selection tool. Cards move a scripted pointer.',
  section: 'Arcade Physics',
  tags: ['physics.overlapCirc', 'overlapRect', 'setVelocity', 'body'],
  docs: ['repo/skills/physics-arcade/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
