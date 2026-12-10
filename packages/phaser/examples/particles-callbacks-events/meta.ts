// phaser example: Particles: Callbacks and Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particles: Callbacks and Events',
  summary:
    'emitCallback and deathCallback tally particles as they are born and die, and the stop and complete events fire when a duration-limited emitter finishes and its last particle dies.',
  section: 'Particles',
  tags: ['emitCallback', 'deathCallback', 'duration', 'stop', 'complete', 'getAliveParticleCount'],
  docs: ['repo/skills/particles/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
