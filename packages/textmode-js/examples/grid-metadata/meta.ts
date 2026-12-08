// textmode-js example: Grid metadata
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grid metadata',
  summary:
    'A checker over every cell, with a readout of grid.cols, grid.rows, cellWidth and cellHeight plus the canvas size in pixels. fontSize() changes the cell size and the grid recomputes to match.',
  section: 'Grid and Coordinates',
  tags: ['t.grid', 'cols', 'rows', 'cellWidth', 'cellHeight', 'fontSize', 't.width'],
  docs: ['repo/docs/grid-and-coordinates.md', 'repo/api/textmode.js/classes/TextmodeGrid.md', 'repo/api/textmode.js/classes/Textmodifier/methods/fontSize.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
