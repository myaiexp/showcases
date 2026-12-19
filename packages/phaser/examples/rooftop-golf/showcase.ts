// phaser showcase: Rooftop Golf
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Rooftop Golf',
  summary:
    'Nine mini-golf holes laid out on city rooftops: press by the ball, pull back and let go, and a dotted line and a power ring show where the shot will go. Sand drags, puddles cost a stroke and send you back, ramps and fans push, a vent cover slides across a gap, a windmill blade sweeps the last gate and a chimney carries a slow ball to its twin. The scorecard tracks every hole against par, and a hole in one sets off confetti. Until you tap, a caddie plays the course and misses now and then.',
  tags: [
    'Arcade physics',
    'Body.setCircle',
    'Body.setDrag',
    'setDamping',
    'setDirectControl',
    'staticGroup',
    'physics.add.collider',
    'physics.add.overlap',
    'WORLD_STEP',
    'make.tilemap',
    'Tilemap.createLayer',
    'Shadow filter',
    'ParticleEmitter',
    'maxAliveParticles',
    'tweens.add',
    'tweens.chain',
    'Camera rotation',
    'Camera fade',
    'Pointer events',
    'time.delayedCall',
    'registry',
  ],
  docs: [
    'repo/skills/physics-arcade/SKILL.md',
    'repo/skills/tilemaps/SKILL.md',
    'repo/skills/filters-and-postfx/SKILL.md',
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
