// phaser showcase: Moth
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Moth',
  summary:
    'A pinball table in a night garden: two petal flippers, a plunger you hold back and let go, three pop bumpers, a spinner, a bank of drop targets and a moth hollow that holds a ball. Drop all four targets and the lantern lights, raising the bonus; catch two balls in the hollow and a swarm of two is loose. The table is dark and lit only by lamps whose light flashes on every bumper hit, over a normal-mapped path of flagstones and moss. On a short screen the camera follows the ball down the table. Until you play, a patient autopilot works the flippers and sometimes misses.',
  tags: [
    'Matter physics',
    'Matter.Body.create (compound)',
    'matter.constraint',
    'isSensor',
    'collisionstart',
    'beforeupdate',
    'runner.fps',
    'positionIterations',
    'lights.addLight',
    'setLighting',
    'Texture.setDataSource',
    'filters.internal.addGlow',
    'CanvasTexture',
    'ParticleEmitter',
    'maxAliveParticles',
    'Camera zoom',
    'tweens.add',
    'registry',
    'activePointers',
    'Keyboard keys',
  ],
  docs: [
    'repo/skills/physics-matter/SKILL.md',
    'repo/skills/v4-new-features/SKILL.md',
    'repo/skills/filters-and-postfx/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/tweens/SKILL.md',
    'repo/skills/cameras/SKILL.md',
    'repo/skills/input-keyboard-mouse-touch/SKILL.md',
    'repo/skills/scenes/SKILL.md',
    'repo/skills/data-manager/SKILL.md',
    'repo/skills/text-and-bitmaptext/SKILL.md',
  ],
  added: '2026-12-19',
});
