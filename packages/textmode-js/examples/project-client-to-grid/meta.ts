// textmode-js example: Client pixels to grid cells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Client pixels to grid cells',
  summary:
    'A plain DOM mousemove supplies clientX and clientY, and projectClientToGrid() turns them into centre-based cell coordinates that highlight the cell under the pointer. Outside the grid both axes are -Infinity.',
  section: 'Grid and Coordinates',
  tags: ['projectClientToGrid', 'inputGrid', 't.grid'],
  docs: ['repo/docs/grid-and-coordinates.md', 'repo/api/textmode.js/classes/Textmodifier/methods/projectClientToGrid.md', 'repo/api/textmode.js/classes/Textmodifier/methods/inputGrid.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
