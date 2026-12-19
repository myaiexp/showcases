// phaser showcase: Thermals
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Thermals',
  summary:
    'A paper glider crosses endless hills at sunset with one button: hold to dive and gather speed, let go to pull up and trade it back for height. Columns of rising air, marked by drifting seeds, carry you back up; lanterns on the way are points, and touching the ground ends the flight. As you go the sky runs from sunset to night and the first stars come out. Until you tap, a pilot flies it and eventually misjudges a hill.',
  tags: [
    'Gradient',
    'noisesimplex2d',
    'TileSprite',
    'Graphics.fillPoints',
    'ParticleEmitter',
    'maxAliveParticles',
    'forEachAlive',
    'Blur filter',
    'enableFilters',
    'BlendModes.MULTIPLY',
    'Camera zoom',
    'cameras.main.centerOn',
    'Keyboard SPACE',
    'registry',
    'tweens.add',
  ],
  docs: [
    'repo/skills/v4-new-features/SKILL.md',
    'repo/skills/filters-and-postfx/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/cameras/SKILL.md',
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
