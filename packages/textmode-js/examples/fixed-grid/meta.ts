// textmode-js example: Fixed and responsive grids
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fixed and responsive grids',
  summary:
    'A diagonal wave of glyphs is drawn over every cell while the grid is switched between fixed sizes (grid.cols and grid.rows assigned by hand) and the responsive default. grid.responsive() and grid.reset() return it to sizing from the canvas and font.',
  section: 'Grid and Coordinates',
  tags: ['grid.cols', 'grid.rows', 'responsive', 'reset'],
  docs: ['repo/docs/grid-and-coordinates.md', 'repo/api/textmode.js/classes/TextmodeGrid.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
