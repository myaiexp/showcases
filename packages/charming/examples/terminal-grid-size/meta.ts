// charming example: Terminal grid: cols and rows or width and height
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal grid: cols and rows or width and height',
  summary:
    'A terminal is sized either in cells (cols and rows) or in pixels (width and height, from which the grid is computed with the font\'s cell size). Both grids are outlined and report their size from renderer._props while a highlighted cell sweeps across them, showing that positions are cells.',
  section: 'Terminal',
  tags: ['cm.terminal', 'cols', 'rows', 'width', 'height', 'cells'],
  docs: ['repo/docs/terminal.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
