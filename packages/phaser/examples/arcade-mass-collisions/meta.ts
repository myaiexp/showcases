// phaser example: Arcade: Mass and Momentum
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arcade: Mass and Momentum',
  summary:
    'Round bodies with setCircle and different mass values collide with full bounce, so heavy balls barely slow while light ones are knocked away. Ball size shows the mass.',
  section: 'Arcade Physics',
  tags: ['setCircle', 'setMass', 'setBounce', 'physics.add.collider', 'body.mass'],
  docs: ['repo/skills/physics-arcade/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
