// textmode-js example: Pixel density
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pixel density',
  summary:
    'pixelDensity() changes how many backing-store pixels sit behind the canvas, whose CSS size is pinned to the pane. The caption reads back t.width, canvas.width and the cell grid: in 0.19.0 a runtime change also scales t.width and the grid, unlike the docs\' fixed-grid description.',
  section: 'Grid and Coordinates',
  tags: ['pixelDensity', 't.width', 't.height', 't.canvas'],
  docs: ['repo/docs/grid-and-coordinates.md', 'repo/api/textmode.js/classes/Textmodifier/methods/pixelDensity.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
