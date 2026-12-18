// melonjs example: Asteroids: pooled bullets, polygon bodies, bursts and screen shake
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Asteroids: pooled bullets, polygon bodies, bursts and screen shake',
  summary:
    'Jagged rocks are dynamic Polygon bodies with no gravity whose collision masks let them pass through each other; bullets are sensor bodies from a createPool pool that go back to the pool on removal. A hit is recorded in onCollisionStart and acted on in update: the rock splits, a ParticleEmitter bursts and the camera shakes. A hand-fed Trail is the exhaust.',
  section: 'Highlights',
  tags: ['createPool', 'Polygon', 'bodyDef', 'gravityScale', 'collisionMask', 'isSensor', 'onActivateEvent', 'adapter.setVelocity', 'onCollisionStart', 'viewport.shake', 'ParticleEmitter', 'Trail.addPoint'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-performance/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-particles-and-trails/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
