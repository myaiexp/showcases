// melonJS: HTML5 game engine for 2D and light 3D, on WebGL 2, WebGPU or Canvas
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'melonJS',
  npm: 'melonjs',
  tagline:
    'A plugin-free HTML5 game engine: sprites, Tiled maps, SAT physics, particles, lights, shader effects and a light 3D tier, on WebGL 2, WebGPU or Canvas.',
  about:
    'Built at 20.19.0 from the topic guides that ship with the engine (packages/melonjs/skills), the README, DOC_README and CHANGELOG, plus the type definitions. Every example runs in its own iframe, because melonJS keeps its state manager, event bus and loader as page-wide module state. Art, maps and sound are made in code.',
  category: 'Graphics',
  homepage: 'https://www.melonjs.org/',
  docsUrl: 'https://melonjs.github.io/melonJS/docs/',
  repo: 'https://github.com/melonjs/melonJS',
  added: '2026-12-08',
  // The Highlights open the gallery, strongest first.
  lead: ['platformer', 'neon-city-3d', 'fireworks', 'lit-dungeon-wall', 'asteroids', 'arcade-attract-mode', 'galton-board'],
  // The skill router's order in skills/melonjs/SKILL.md, after a Highlights section.
  sections: [
    'Highlights',
    'Getting started',
    'Scenes and state',
    'Renderables',
    'Sprites and animation',
    'Input',
    'Physics',
    'Math',
    'Tilemaps',
    'Audio',
    'Effects and shaders',
    '3D',
    'Camera and drawing',
    'UI and text',
    'Particles and trails',
    'Lighting',
    'Display and scaling',
    'Events',
    'Performance',
    'Renderer backends',
  ],
});
