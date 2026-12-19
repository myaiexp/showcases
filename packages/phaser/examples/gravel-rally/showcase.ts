// phaser showcase: Gravel Rally
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Gravel Rally',
  summary:
    'A top-down time trial on a forest stage that is generated fresh each day: three laps of tarmac that grips and gravel that lets the tail out, with the camera turning so up is always where the car points. Skid marks scuff into the ground and slowly fade, gravel flies off the rear wheels, and a translucent ghost of your best lap drives alongside, with a split against it at every checkpoint. The corner minimap shows both cars. Until you tap, a driver with the odd wobble takes the stage.',
  tags: [
    'RenderTexture',
    'RenderTexture.stamp',
    'RenderTexture.erase',
    'Graphics.fillTriangle',
    'Blitter',
    'TileSprite',
    'Camera.setRotation',
    'cameras.add',
    'Camera.ignore',
    'ParticleEmitter',
    'emitParticleAt',
    'maxAliveParticles',
    'textures.createCanvas',
    'Keyboard.addKey',
    'activePointers',
    'tweens.add',
    'time.delayedCall',
  ],
  docs: [
    'repo/skills/render-textures/SKILL.md',
    'repo/skills/cameras/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/graphics-and-shapes/SKILL.md',
    'repo/skills/sprites-and-images/SKILL.md',
    'repo/skills/input-keyboard-mouse-touch/SKILL.md',
    'repo/skills/scenes/SKILL.md',
    'repo/skills/tweens/SKILL.md',
    'repo/skills/time-and-timers/SKILL.md',
    'repo/skills/text-and-bitmaptext/SKILL.md',
  ],
  added: '2026-12-19',
});
