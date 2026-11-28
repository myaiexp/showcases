// d3 example: An SVG file, loaded and cloned
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'An SVG file, loaded and cloned',
  summary:
    'A small SVG file (a petal drawn with d3.arc, saved as a Blob in the page) is loaded with d3.svg, which parses it into a Document. Its <g> is imported twelve times through selection.join into a ring, then recoloured and spun with ordinary selections and transitions.',
  section: 'd3-fetch',
  tags: ['svg', 'arc', 'arc.cornerRadius', 'selection.join', 'interpolateRainbow', 'transition.delay', 'easeBackOut'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/d3-fetch.md',
    'repo/docs/d3-shape/arc.md',
    'repo/docs/d3-selection/joining.md',
    'repo/docs/d3-scale-chromatic/cyclical.md',
    'repo/docs/d3-transition/timing.md',
    'repo/docs/d3-ease.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
