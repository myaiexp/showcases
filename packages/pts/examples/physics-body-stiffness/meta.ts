// pts example: Body Stiffness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Body Stiffness',
  summary:
    'Three identical squares built with Body.fromGroup at stiffness 0.1, 0.4 and 1 share a World with three heavy Particles and tumble around the floor, the softer ones flexing more. The scene restarts every few seconds.',
  section: 'Physics',
  tags: ['Body.fromGroup', 'World.add', 'World.drawBodies', 'World.drawParticles', 'Polygon.rectangle'],
  docs: ['repo/docs.md', 'repo/src/Physics.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
