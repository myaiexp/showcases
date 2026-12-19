// phaser showcase: After Hours
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'After Hours',
  summary:
    'A stealth heist in a dark gallery after closing. Tap a floor tile and the thief walks there by the shortest path; lift the three marked artworks and slip out through the skylight. Guards sweep flashlight cones along their patrols, cameras swivel, and lasers blink, and the lit area you can read on the floor is exactly where you will be seen. Six galleries, three tries, and a time bonus for a quick getaway; in a card the thief plays on his own, waiting in the shadows for the next gap.',
  tags: [
    'lights.addConeLight',
    'Light.setCone',
    'setLighting',
    'Texture.setDataSource',
    'make.tilemap',
    'Tilemap.createLayer',
    'Graphics.fillPath',
    'tweens',
    'Filters.Blur',
    'camera.fadeOut',
    'camera.shake',
    'ParticleEmitter',
    'Input.Keyboard',
    'Scenes',
  ],
  docs: [
    'repo/docs/Phaser 4 Cone Lights/Phaser 4 Cone Lights.md',
    'repo/skills/tilemaps/SKILL.md',
    'repo/skills/filters-and-postfx/SKILL.md',
    'repo/skills/graphics-and-shapes/SKILL.md',
    'repo/skills/cameras/SKILL.md',
    'repo/skills/tweens/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/input-keyboard-mouse-touch/SKILL.md',
    'repo/skills/scenes/SKILL.md',
  ],
  added: '2026-12-19',
});
