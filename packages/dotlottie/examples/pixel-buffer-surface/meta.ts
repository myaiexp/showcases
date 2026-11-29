// dotlottie example: Read the pixel buffer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Read the pixel buffer",
  summary:
    "A RenderSurface ({ width, height }) can stand in for a canvas: the player rasterises into memory and the buffer property holds the RGBA pixels, which the page copies to a 2D canvas with putImageData on every render event. No canvas is ever attached to the player.",
  section: "Performance",
  tags: ['buffer', 'RenderSurface', 'render', 'canvas'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/gpu-rendering-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
