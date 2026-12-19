// textmode-js showcase: Undercroft
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Undercroft',
  summary:
    'A torch-lit dungeon crawl on a character grid. Every floor is generated from a seeded random stream, the view follows the hero with translate, and the light is the library\'s own: a cold ambient light, a flickering warm point light at the hero and point lights at the braziers pool across flat cells. A second layer with a smaller font prints the status and message log with markup, and FIGlet banners announce each depth and the end. Click or tap a cell to walk there, use arrows or WASD, swipe, or the on-screen pad.',
  tags: [
    'ambientLight', 'pointLight', 'lightFalloff', 'noise', 'randomStream', 'layers.add', 'fontSize', 'translate', 'print',
    'markup', 'FigletPlugin', 'parseFigFont', 'figText', 'figTextWidth', 'inputGrid', 'swipe', 'touch', 'ease',
  ],
  docs: [
    'repo/docs/lighting.md',
    'repo/docs/layers-and-compositing.md',
    'repo/docs/figlet-typography.md',
    'repo/docs/text-and-glyph-ramps.md',
    'repo/docs/grid-and-coordinates.md',
    'repo/docs/event-handling.md',
    'repo/docs/randomness-math-vectors-and-noise.md',
    'repo/api/textmode.js/classes/Textmodifier/methods/inputGrid.md',
  ],
  added: '2026-12-19',
});
