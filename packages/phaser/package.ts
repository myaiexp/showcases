// Phaser: 2D game framework for the browser, WebGL first in v4
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Phaser',
  npm: 'phaser',
  tagline:
    'A 2D game framework: scenes, sprites, tweens, particles, cameras, two physics engines, tilemaps and input, drawn by a WebGL renderer rebuilt for v4 with filters, lights and shaders.',
  about: [
    'A Phaser game is a Phaser.Game made from one config, running one or more Scenes. Each scene gets factories (this.add, this.make), a loader, a clock, a tween manager, cameras, input and, when asked, Arcade or Matter physics.',
    'Phaser 4 replaced the v3 pipelines with render nodes, turned FX and masks into filters that work on any game object or camera, and added lighting, Gradient and Noise objects, SpriteGPULayer and TilemapGPULayer.',
    'Every texture here is drawn in code (Graphics.generateTexture, canvas textures or data: URLs), so nothing is fetched. Cards play themselves; full views take the pointer and keyboard once the game is clicked.',
  ].join(' '),
  category: 'Graphics',
  homepage: 'https://phaser.io',
  docsUrl: 'https://docs.phaser.io',
  repo: 'https://github.com/phaserjs/phaser',
  added: '2026-12-10',
  // Showcases first (small complete games, in the design's order), then the Highlights, which
  // open on what Phaser does best, strongest first.
  lead: [
    'neon-arena',
    'after-hours',
    'moth-pinball',
    'harbour-crane',
    'thermals',
    'rooftop-golf',
    'reef-match',
    'greenhouse',
    'searchlights',
    'cliff-runner',
    'demolition',
    'neon-bloom',
    'firefly-meadow',
    'star-defense',
    'procedural-sea',
    'split-screen',
    'fireworks',
    'light-painting',
    'tile-wave',
  ],
  // Highlights first, then the skills/ guides grouped as the README introduces Phaser: setup and
  // scenes, what goes on screen, what moves it, v4 rendering, cameras and input, physics and
  // worlds, the utilities, then loading, scaling and sound.
  sections: [
    'Highlights',
    'Game Setup',
    'Scenes',
    'Sprites and Images',
    'Graphics and Shapes',
    'Text',
    'Tweens',
    'Animations',
    'Time and Timers',
    'Particles',
    'Filters',
    'v4 Rendering',
    'Render Textures',
    'Cameras',
    'Input',
    'Arcade Physics',
    'Matter Physics',
    'Tilemaps',
    'Curves and Paths',
    'Groups and Containers',
    'Actions',
    'Geometry and Math',
    'Data and Events',
    'Loading Assets',
    'Scale',
    'Audio',
  ],
});
