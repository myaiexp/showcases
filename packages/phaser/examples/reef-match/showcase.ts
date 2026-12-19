// phaser showcase: Reef
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Reef',
  summary:
    'A match-three puzzle in a rock pool. Drag a creature toward a neighbour to line up three urchins, starfish, shells, crabs, anemones or pearls; four make a current, five a whirlpool, an L or T a bubble bomb. Each level gives a move budget and goals (collect crabs, break the sand under the creatures), six levels and then endless water, while ripples play across the pool.',
  // The library APIs this piece composes.
  tags: [
    'tweens.add',
    'add.timeline',
    'Timeline',
    'Container',
    'add.particles',
    'ParticleEmitter.explode',
    'Input pointermove',
    'Keyboard keydown',
    'Camera.flash',
    'Displacement filter',
    'enableFilters',
    'TileSprite',
    'Graphics.generateTexture',
    'createCanvas',
    'Text',
  ],
  // The vendored docs files whose APIs it uses (keys of docs/MANIFEST.json).
  docs: [
    'repo/skills/tweens/SKILL.md',
    'repo/skills/time-and-timers/SKILL.md',
    'repo/skills/groups-and-containers/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/input-keyboard-mouse-touch/SKILL.md',
    'repo/skills/cameras/SKILL.md',
    'repo/skills/filters-and-postfx/SKILL.md',
    'repo/skills/graphics-and-shapes/SKILL.md',
  ],
  added: '2026-12-19',
});
