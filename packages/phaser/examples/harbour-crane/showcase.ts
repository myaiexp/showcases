// phaser showcase: Harbour Crane
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Harbour Crane',
  summary:
    'A gantry crane swings a shipping container over a barge: tap to let it go and it lands on the stack under real rigid-body physics. Land it dead centre for a combo and the stack squares up; land it badly and the tower leans, and one container in the sea ends the round. Every ten containers the wind rises and the swing widens, the camera climbs and pulls back with the tower, and the sky turns from afternoon to dusk with the height. Until you tap, an operator plays it and misses now and then.',
  tags: [
    'Matter physics',
    'matter.add.constraint',
    'matter.add.rectangle',
    'matter.add.image',
    'collisionstart',
    'beforeupdate',
    'enableSleeping',
    'Gradient',
    'ParticleEmitter',
    'maxAliveParticles',
    'tweens.add',
    'Camera zoom',
    'time.delayedCall',
    'Keyboard SPACE',
    'registry',
  ],
  docs: [
    'repo/skills/physics-matter/SKILL.md',
    'repo/skills/v4-new-features/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/tweens/SKILL.md',
    'repo/skills/cameras/SKILL.md',
    'repo/skills/input-keyboard-mouse-touch/SKILL.md',
    'repo/skills/scenes/SKILL.md',
    'repo/skills/time-and-timers/SKILL.md',
    'repo/skills/text-and-bitmaptext/SKILL.md',
  ],
  added: '2026-12-19',
});
