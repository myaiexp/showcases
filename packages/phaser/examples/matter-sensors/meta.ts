// phaser example: Matter: Sensors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matter: Sensors',
  summary:
    'A static sensor rectangle detects bodies without blocking them. collisionstart and collisionend on the world light the zone up and count how many balls are inside it as they fall through.',
  section: 'Matter Physics',
  tags: ['isSensor', 'collisionstart', 'collisionend', 'matter.world.on', 'setOnCollide'],
  docs: ['repo/skills/physics-matter/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
