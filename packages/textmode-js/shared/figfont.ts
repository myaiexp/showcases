// FIGfont text built in code: textmode.figlet.js ships no .flf fonts, so glyphs are rasterised from a 2D canvas
//
// Returns the text of a valid FIGfont v2 file. Pass it to `t.parseFigFont(name, flf)`.

export interface BlockFontOptions {
  /** Rows per FIGcharacter (default 7). */
  rows?: number;
  /** Widest FIGcharacter in columns (default 8). */
  cols?: number;
  /** The glyph fill. Never '@' (the endmark) or '$' (the hardblank). Default '#'. */
  fill?: string;
  /** Canvas font weight (default 'bold'). */
  weight?: 'normal' | 'bold';
  /** Canvas font style (default 'normal'). */
  style?: 'normal' | 'italic';
  /** The layout the font asks for when `figText` gets no `horizontalLayout` (default 'fitted'). */
  layout?: 'full' | 'fitted' | 'smushed';
  /** Print direction written in the header: 0 left to right, 1 right to left (default 0). */
  printDirection?: 0 | 1;
}

/** The code points a FIGfont must define, in file order: ASCII 32..126, then the seven German letters. */
const REQUIRED = [...Array.from({ length: 95 }, (_, i) => i + 32), 196, 214, 220, 228, 246, 252, 223];
const cache = new Map<string, string>();

/** FIGfont text for a block font whose letters are rasterised from the browser's monospace font. */
export function blockFont(opts: BlockFontOptions = {}): string {
  const { rows = 7, cols = 8, fill = '#', weight = 'bold', style = 'normal', layout = 'fitted', printDirection = 0 } = opts;
  const key = JSON.stringify([rows, cols, fill, weight, style, layout, printDirection]);
  const hit = cache.get(key);
  if (hit) return hit;

  // Cells are about twice as tall as wide, so a glyph is drawn into a canvas twice as tall per row.
  const sample = 4;
  const c = document.createElement('canvas');
  c.width = cols * sample;
  c.height = rows * sample * 2;
  const g = c.getContext('2d', { willReadFrequently: true })!;

  const glyph = (code: number): string[] => {
    if (code === 32) return Array.from({ length: rows }, () => '$$$');
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = '#000';
    // A capital is about 0.72em tall, so the font is sized to make capitals fill the box, then
    // squeezed sideways until a monospace advance (0.6em) fits the box width.
    const fontSize = c.height * 1.3;
    g.font = `${style} ${weight} ${Math.round(fontSize)}px monospace`;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.save();
    g.translate(c.width / 2, c.height * 0.97);
    g.scale((c.width * 0.9) / (0.6 * fontSize), 1);
    g.fillText(String.fromCharCode(code), 0, 0);
    g.restore();
    const data = g.getImageData(0, 0, c.width, c.height).data;
    const grid: boolean[][] = [];
    for (let r = 0; r < rows; r++) {
      const row: boolean[] = [];
      for (let col = 0; col < cols; col++) {
        let sum = 0;
        for (let y = 0; y < sample * 2; y++) {
          for (let x = 0; x < sample; x++) sum += data[((r * sample * 2 + y) * c.width + col * sample + x) * 4 + 3]!;
        }
        row.push(sum / (sample * sample * 2 * 255) > 0.3);
      }
      grid.push(row);
    }
    // Trim empty columns so letters get their own widths, then leave one blank column.
    const used = grid[0]!.map((_, col) => grid.some((row) => row[col]));
    const first = used.indexOf(true);
    const last = used.lastIndexOf(true);
    if (first < 0) return Array.from({ length: rows }, () => ' ');
    return grid.map((row) => row.slice(first, last + 1).map((on) => (on ? fill : ' ')).join('') + ' ');
  };

  const fullLayout = layout === 'smushed' ? 128 + 1 : layout === 'fitted' ? 64 : 0;
  const oldLayout = layout === 'smushed' ? 1 : layout === 'fitted' ? 0 : -1;
  const body = REQUIRED.map((code) => {
    const lines = glyph(code);
    return lines.map((line, i) => line + (i === lines.length - 1 ? '@@' : '@')).join('\n');
  }).join('\n');
  const header = `flf2a$ ${rows} ${rows} ${cols + 2} ${oldLayout} 2 ${printDirection} ${fullLayout} 0`;
  const flf = `${header}\nBlock font rasterised from a 2D canvas\nbuilt in code, no file\n${body}\n`;
  cache.set(key, flf);
  return flf;
}
