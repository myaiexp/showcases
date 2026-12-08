// pts example: Cloth From Links
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cloth From Links',
  summary:
    'A cloth made by hand: Body.init places a grid of Particles, Body.link joins each to its right and lower neighbour, and the top row is locked and moved to the pointer while a breeze adds force with addForce.',
  section: 'Physics',
  tags: ['Body.init', 'Body.link', 'Body.linksToLines', 'Particle.lock', 'Particle.position', 'Particle.addForce'],
  docs: ['repo/docs.md', 'repo/src/Physics.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
