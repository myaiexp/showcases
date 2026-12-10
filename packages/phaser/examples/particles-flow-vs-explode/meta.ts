// phaser example: Particles: Flow vs Explode
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particles: Flow vs Explode',
  summary:
    'A flow emitter releases a few particles every 60 ms, while an explode emitter fires a whole batch at once on a timer. Click to burst from the pointer.',
  section: 'Particles',
  tags: ['add.particles', 'frequency', 'quantity', 'explode', 'flow'],
  docs: ['repo/skills/particles/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
