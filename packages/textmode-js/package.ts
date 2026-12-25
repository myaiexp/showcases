// textmode.js: real-time ASCII and textmode graphics on a WebGL2 grid of character cells
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'textmode.js',
  npm: 'textmode.js',
  tagline:
    'A creative-coding library for real-time ASCII art: a p5-style drawing API whose shapes, 3D meshes, lights, shaders, images and video all land in a grid of character cells, drawn by WebGL2.',
  about:
    'textmode.js replaces pixels with cells. Every cell holds a glyph, a glyph colour and a background colour, and the drawing API (rect, line, ellipse, bezierCurve, box, sphere, torus, print) fills cells with whatever character and colours are current. Around that sit the parts of a creative-coding toolkit: a draw loop with frame timing, push/pop transforms in 2D and 3D, cameras, ambient and point lights, seeded randomness, noise, vectors and easing, glyph ramps that turn numbers into characters, BBCode-style markup for printed text, mouse, touch, keyboard and gamepad input, and runtime font and tileset loading. The GPU side is open too: layers with their own grids and fonts composite with blend modes, framebuffers render offscreen, GLSL material shaders write glyph and colour data directly, and canvases, images and video convert into character art. The official add-ons textmode.filters.js (post-processing filters), textmode.figlet.js (FIGlet banner fonts) and textmode.export.js (text, SVG, JSON, image, GIF, video and ZIP export) are used where the docs describe them.',
  category: 'Graphics',
  homepage: 'https://code.textmode.art',
  docsUrl: 'https://code.textmode.art/docs/',
  repo: 'https://github.com/humanbydefinition/textmode.js',
  added: '2026-12-08',
  credit: {
    text: 'humanbydefinition: textmode.js documentation (code.textmode.art)',
    url: 'https://code.textmode.art',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
  // The gallery opens on what the library does at full stretch: the showcases, then the strongest
  // reference examples.
  lead: [
    'undercroft',
    'night-city',
    'marquee',
    'shader-glyph-plasma',
    'lit-ascii-torus',
    'live-canvas-as-ascii',
    'parallax-font-layers',
    'crt-monitor',
    'warp-tunnel',
    'click-ripples',
    'noise-weather-map',
    'arrow-flock',
    'glyph-rain',
    'terminal-dashboard',
  ],
  // Highlights first, then the docs' guide order: Start here, Core drawing, Nearby topics
  // (fundamentals.md), then Rendering techniques, 3D, Runtime extension and Media (advanced.md),
  // and the add-on pages.
  sections: [
    'Highlights',
    'Sketch Lifecycle',
    'Grid and Coordinates',
    'Drawing Shapes',
    'Characters and Colors',
    'Text and Glyph Ramps',
    'Animation and Timing',
    'Randomness and Noise',
    'Transforms',
    'Input Events',
    'Fonts and Tilesets',
    'Media Sources',
    'Layers and Compositing',
    'Filters',
    'Framebuffers',
    'Shaders',
    '3D Drawing',
    'Cameras and Projection',
    'Lighting',
    'Loading and Errors',
    'Plugins',
    'Media Conversion',
    'Exporting',
    'FIGlet Typography',
  ],
});
