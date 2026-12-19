// phaser showcase: Greenhouse
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Greenhouse',
  summary:
    'A gardener pushes plant pots across a glasshouse floor onto sunlit tiles. Ten original levels grow from one pot to a crowded bed, each with a par; undo, restart and a level select keep a slip cheap. Pots wobble as they slide, sprout when they land in the sun, and every level change wipes through a leafy curtain. In a card the gardener plays the solver\'s solutions on its own.',
  tags: [
    'make.tilemap',
    'Tilemap.createLayer',
    'tweens',
    'RetroFont',
    'BitmapText',
    'Filters.Wipe',
    'lights.addLight',
    'setLighting',
    'Texture.setDataSource',
    'ParticleEmitter',
    'Scenes',
    'Input.Keyboard',
  ],
  docs: [
    'repo/skills/tilemaps/SKILL.md',
    'repo/skills/filters-and-postfx/SKILL.md',
    'repo/skills/text-and-bitmaptext/SKILL.md',
    'repo/skills/tweens/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/input-keyboard-mouse-touch/SKILL.md',
    'repo/skills/scenes/SKILL.md',
    'repo/docs/Phaser 4 Cone Lights/Phaser 4 Cone Lights.md',
  ],
  added: '2026-12-19',
});
