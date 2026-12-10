// crashcat example: KCC: Walking and Sliding
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'KCC: Walking and Sliding',
  summary:
    "A kinematic capsule character walks around pillars and along walls, sliding past them; kcc.update moves it with collision and reports the ground state. In the full view WASD or the arrow keys drive it.",
  section: 'Character Controllers',
  tags: ['kcc.create', 'kcc.update', 'kcc.createDefaultUpdateSettings', 'KCC.linearVelocity', 'GroundState', 'kcc.isSupported'],
  docs: ['repo/README.md', 'repo/src/character/kcc.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
