// crashcat: 3D rigid-body physics in pure JavaScript
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'crashcat',
  npm: 'crashcat',
  tagline:
    'Rigid-body physics in pure JavaScript: convex and mesh shapes, eight constraint types with motors and springs, continuous collision, sensors, queries and a kinematic character controller.',
  about: [
    'crashcat simulates rigid bodies on a JoltPhysics-style pipeline: a dynamic-BVH broadphase split into layers, GJK/EPA narrowphase with convex radii, contact manifolds, islands, sleeping and a sequential-impulse solver for contacts and constraints.',
    'Listeners see and edit contacts as they happen, queries cast rays and shapes through the world, and the kcc module walks a capsule up stairs and slopes. crashcat/three adds shape helpers and a batched debug renderer.',
    'Every scene here is built in code and simulated in the page; the meshes are crashcat/three shape helpers following their bodies.',
  ].join(' '),
  category: 'Graphics',
  homepage: 'https://crashcat.dev',
  docsUrl: 'https://github.com/isaac-mason/crashcat#readme',
  repo: 'https://github.com/isaac-mason/crashcat',
  added: '2026-12-10',
  // The Highlights open on what crashcat does best, strongest first.
  lead: [
    'ragdoll-stairs',
    'wrecking-ball',
    'avalanche',
    'domino-spiral',
    'rover',
    'plinko',
    'newtons-cradle',
    'tower-and-cannon',
    'orbit-swarm',
  ],
  // Highlights first, then the README's order: quick start, the world, bodies, shapes, listener,
  // queries, constraints, character controllers, multiple worlds and serialization, common
  // mistakes, optimization, determinism, custom shapes and the three.js debug renderer. The
  // narrowphase functions (GJK, supports, hull building) come from the src/ TSDoc.
  sections: [
    'Highlights',
    'Quick Start',
    'Physics World',
    'Rigid Bodies',
    'Shapes',
    'Listener',
    'Queries',
    'Constraints',
    'Character Controllers',
    'Worlds and Serialization',
    'Common Mistakes',
    'Optimization',
    'Determinism',
    'Custom Shapes',
    'Debug Renderer',
    'Collision Algorithms',
  ],
});
