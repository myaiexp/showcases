// phaser showcase: Neon Arena
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Neon Arena',
  summary:
    'A twin-stick shooter in a glowing grid arena. Waves of drifters, splitters and dashers pour out of edge portals, and every fifth wave a ring of turrets joins in. Move and aim apart, grab spread shots and shields, and chain kills without a hit to push the score multiplier. Bloom, a vignette, a glowing ship and a barrel-distortion pulse on every hit sit on top of Arcade physics.',
  // The library APIs this piece composes.
  tags: [
    'Arcade Physics',
    'physics.add.group',
    'overlap',
    'ParallelFilters',
    'Threshold',
    'Blur',
    'Barrel',
    'Vignette',
    'Glow',
    'enableFilters',
    'ParticleEmitter',
    'maxAliveParticles',
    'camera.startFollow',
    'camera.shake',
    'camera.flash',
    'tweens',
    'activePointers',
    'keyboard.addKeys',
    'Scene',
  ],
  // The vendored docs files whose APIs it uses (keys of docs/MANIFEST.json).
  docs: [
    'repo/skills/physics-arcade/SKILL.md',
    'repo/skills/filters-and-postfx/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/particles/references/REFERENCE.md',
    'repo/skills/cameras/SKILL.md',
    'repo/skills/tweens/SKILL.md',
    'repo/skills/groups-and-containers/SKILL.md',
    'repo/skills/input-keyboard-mouse-touch/SKILL.md',
    'repo/skills/scenes/SKILL.md',
  ],
  added: '2026-12-19',
});
