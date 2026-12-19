// phaser showcase: Lantern Caves
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Lantern Caves',
  summary:
    'A platformer in the dark. Every run digs a new cave, and the only light is your lantern, whose reach is exactly the oil you have left. Gather twelve crystals, refill at the oil lamps, keep clear of the bats that wake when your light finds them, then ride the lift down to a deeper cave. Walk with the arrows or a thumb-stick and jump with space or the button; a corner map fills in as you explore. In a card the miner plays on his own, hopping the pits and hunting crystals.',
  tags: [
    'make.tilemap',
    'Tilemap.createLayer',
    'Texture.setDataSource',
    'lights.addLight',
    'setLighting',
    'physics.arcade',
    'TilemapLayer.setCollisionBetween',
    'Camera.startFollow',
    'Camera.setDeadzone',
    'cameras.add',
    'RenderTexture',
    'ParticleEmitter',
    'Input.Keyboard',
    'Scenes',
  ],
  docs: [
    'repo/skills/tilemaps/SKILL.md',
    'repo/skills/physics-arcade/SKILL.md',
    'repo/skills/cameras/SKILL.md',
    'repo/skills/render-textures/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/v4-new-features/SKILL.md',
    'repo/skills/input-keyboard-mouse-touch/SKILL.md',
    'repo/skills/tweens/SKILL.md',
    'repo/skills/scenes/SKILL.md',
  ],
  added: '2026-12-19',
});
