// Charming: data-driven creative coding on Canvas, WebGL and an ASCII terminal, plus DOM and math helpers
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Charming',
  npm: 'charmingjs',
  tagline:
    'A declarative language for drawing shapes from data, on Canvas, batched WebGL with GLSL attributes, or an ASCII terminal rasterised in WebAssembly.',
  about:
    'Charming treats generative art like a chart: a flow holds data, append() draws one shape per datum with each attribute computed from it, and transforms such as mapPosition and mapAttrs scale the values to the screen. The same flow runs on three renderers: the Canvas 2D API, a WebGL renderer that draws every appended circle or rect in one instanced call and accepts GLSL functions as attributes (so position, radius, colour or a whole fragment shader run on the GPU), and a terminal renderer whose grid of characters is computed by a software rasteriser written in Rust and compiled to WebAssembly. Alongside sit small helpers that work without a flow: data-driven HTML and SVG from tagged templates, a sharp 2D context, SVG path builders, text flowed through any closed shape with Pretext, 2D vectors and Perlin noise. Charming draws a frame when you call render(), so every animated example here runs its own frame loop.',
  category: 'Graphics',
  homepage: 'https://charmingjs.org',
  docsUrl: 'https://charmingjs.org/get-started',
  repo: 'https://github.com/charming-art/charming',
  added: '2026-11-29',
  // The Highlights open on what the three renderers can do at full stretch.
  lead: [
    'ten-thousand-gpu-circles',
    'ascii-fire',
    'shader-art-rect',
    'one-flow-three-renderers',
    'noise-flow-field',
    'text-in-a-heart',
    'matrix-rain',
    'flocking-boids',
    'mandelbrot-zoom',
    'sorted-letter-bars',
    'emoji-clover',
    'rainbow-figlet-banner',
    'particle-fountain',
  ],
  // Highlights first, then the API index's order: Charming Core (flow, shape, process, transform,
  // scale, WebGL), Terminal, DOM, Canvas, Path, Pretext, Vector, Noise.
  sections: [
    'Highlights',
    'Flow',
    'Shape',
    'Process',
    'Transform',
    'Scale',
    'WebGL',
    'Terminal',
    'DOM',
    'Canvas',
    'Path',
    'Pretext',
    'Vector',
    'Noise',
  ],
});
