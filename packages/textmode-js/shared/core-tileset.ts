// A tiny icon sheet drawn in code, so tileset examples need no image file or network
//
// Eight 8x8 icons in a 4 x 2 grid. `plain` draws them white on transparent (textmode recolours
// them with the current glyph and cell colours); `coloured` gives every icon its own colours.

export const ICON_COLUMNS = 4;
export const ICON_ROWS = 2;
export const ICON_SIZE = 8;
/** The inline `map` rows for the sheet: tile 0 is 'A', tile 1 is 'B', tile 4 is 'E'. */
export const ICON_MAP = ['ABCD', 'EFGH'];
export const ICON_NAMES = ['heart', 'star', 'smile', 'arrow', 'diamond', 'frame', 'cross', 'tree'];

const ICONS = [
  ['.##..##.', '########', '########', '########', '.######.', '..####..', '...##...', '........'],
  ['...##...', '...##...', '########', '.######.', '..####..', '.##..##.', '.#....#.', '........'],
  ['..####..', '.#....#.', '#.#..#.#', '#......#', '#.#..#.#', '#..##..#', '.#....#.', '..####..'],
  ['...##...', '..####..', '.######.', '...##...', '...##...', '...##...', '...##...', '........'],
  ['...##...', '..####..', '.######.', '########', '.######.', '..####..', '...##...', '........'],
  ['########', '#......#', '#.####.#', '#.#..#.#', '#.#..#.#', '#.####.#', '#......#', '########'],
  ['##....##', '###..###', '.######.', '..####..', '..####..', '.######.', '###..###', '##....##'],
  ['...##...', '..####..', '.######.', '########', '..####..', '.######.', '...##...', '...##...'],
];
const COLOURS = ['#ff4d6d', '#ffd23f', '#7bdff2', '#80ed99', '#c77dff', '#ff9f1c', '#f15bb5', '#2dc653'];

export function makeIconSheet(coloured: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = ICON_COLUMNS * ICON_SIZE;
  canvas.height = ICON_ROWS * ICON_SIZE;
  const g = canvas.getContext('2d')!;
  ICONS.forEach((rows, i) => {
    const ox = (i % ICON_COLUMNS) * ICON_SIZE;
    const oy = Math.floor(i / ICON_COLUMNS) * ICON_SIZE;
    g.fillStyle = coloured ? COLOURS[i]! : '#ffffff';
    rows.forEach((row, y) => {
      for (let x = 0; x < ICON_SIZE; x++) if (row[x] === '#') g.fillRect(ox + x, oy + y, 1, 1);
    });
  });
  return canvas;
}
