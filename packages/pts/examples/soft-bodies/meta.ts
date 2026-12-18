// pts example: Soft Bodies
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Soft Bodies',
  summary:
    'A physics World drops soft polygon Bodies and round Particles that collide and settle. Grab any vertex or ball and the Particle is locked to the pointer while you hold it.',
  section: 'Highlights',
  tags: ['World', 'World.update', 'Body.fromGroup', 'Particle', 'Particle.lock', 'Particle.position', 'Polygon.fromCenter'],
  docs: ['repo/docs.md', 'repo/src/Physics.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
