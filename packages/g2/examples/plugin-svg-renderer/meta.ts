// g2 example: SVG renderer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'SVG renderer',
  summary:
    'The same bar chart drawn with the g-svg Renderer passed as the renderer option, so every bar is a DOM element you can inspect; the default is the built-in canvas renderer.',
  section: 'Plugin',
  tags: ['renderer', 'g-svg', 'interval'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/plugin/renderer.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
