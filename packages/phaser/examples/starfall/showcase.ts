// phaser showcase: Starfall
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Starfall',
  summary:
    'A tiny comet has two minutes to cross a storm of falling sparks: spirals from turrets, curtains with a drifting gap, aimed fans and rings that close in with one way out. Drag anywhere and the comet moves by your finger, so your thumb never hides it; slip close to sparks to graze them for points, and three hits end the run. All twenty-five thousand sparks are one static GPU buffer that animates itself, behind a camera bloom.',
  // The library APIs this piece composes.
  tags: [
    'SpriteGPULayer',
    'addMember',
    'MemberAnimation',
    'creationTime',
    'resetTimer',
    'setTimerPaused',
    'timeElapsed',
    'ParallelFilters',
    'Threshold',
    'Blur',
    'Vignette',
    'ParticleEmitter',
    'maxAliveParticles',
    'camera.shake',
    'camera.flash',
    'TileSprite',
    'CanvasTexture',
    'tweens',
    'activePointers',
    'keyboard.addKeys',
    'Scene',
  ],
  // The vendored docs files whose APIs it uses (keys of docs/MANIFEST.json).
  docs: [
    'repo/skills/v4-new-features/SKILL.md',
    'repo/src/gameobjects/spritegpulayer/typedefs/Member.js',
    'repo/src/gameobjects/spritegpulayer/typedefs/MemberAnimation.js',
    'repo/skills/filters-and-postfx/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/cameras/SKILL.md',
    'repo/skills/input-keyboard-mouse-touch/SKILL.md',
    'repo/skills/scenes/SKILL.md',
    'repo/skills/tweens/SKILL.md',
  ],
  added: '2026-12-19',
});
