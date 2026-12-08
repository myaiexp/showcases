// textmode-js example: Centre-based origin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Centre-based origin',
  summary:
    'Axes drawn with line() cross at (0, 0), the middle of the grid, while a marker orbits it by translate(). The marker\'s printed coordinates show that x grows right and y grows down.',
  section: 'Grid and Coordinates',
  tags: ['translate', 'point', 'line', 'print', 'printAlign', 't.grid'],
  docs: ['repo/docs/grid-and-coordinates.md', 'repo/api/textmode.js/classes/Textmodifier/methods/translate.md', 'repo/api/textmode.js/classes/Textmodifier/methods/point.md', 'repo/api/textmode.js/classes/Textmodifier/methods/print.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
