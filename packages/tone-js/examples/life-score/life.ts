// Life Score logic (Tone-free): the Life step, column to notes, stamps, soups, velocity
export const COLS = 16;
export const ROWS = 10;
/** The bottom rows feed the bass. */
export const BASS_ROWS = 3;

/** ROWS x COLS cells, row-major, 1 = alive; row 0 is the top (highest pitch). */
export type Board = Uint8Array;

export const createBoard = (): Board => new Uint8Array(COLS * ROWS);
export const cellAt = (r: number, c: number): number => r * COLS + c;
export const population = (b: Board): number => b.reduce((n, v) => n + v, 0);
export const sameBoard = (a: Board, b: Board): boolean => a.every((v, i) => v === b[i]);

/** Seeded random in [0, 1): mulberry32. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One generation. `born` marks the cells that were dead and are alive now. */
export function step(board: Board, wrap: boolean): { board: Board; born: Board } {
  const next = createBoard();
  const born = createBoard();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      let n = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          let rr = r + dr;
          let cc = c + dc;
          if (wrap) {
            rr = (rr + ROWS) % ROWS;
            cc = (cc + COLS) % COLS;
          } else if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
          n += board[cellAt(rr, cc)]!;
        }
      }
      const i = cellAt(r, c);
      const alive = board[i] === 1 ? n === 2 || n === 3 : n === 3;
      next[i] = alive ? 1 : 0;
      born[i] = alive && board[i] === 0 ? 1 : 0;
    }
  }
  return { board: next, born };
}

export interface ColumnNotes {
  /** Live rows, top to bottom: each sounds its pitch on the PolySynth. */
  rows: number[];
  /** The one bass row: the lowest live cell among the bottom three rows, or null. */
  bass: number | null;
}

export function columnNotes(board: Board, col: number): ColumnNotes {
  const rows: number[] = [];
  let bass: number | null = null;
  for (let r = 0; r < ROWS; r++) {
    if (board[cellAt(r, col)] !== 1) continue;
    rows.push(r);
    if (r >= ROWS - BASS_ROWS) bass = r;
  }
  return { rows, bass };
}

/** Velocity for each of `n` notes sounding together: constant power, so a full column does not clip. */
export function velocityFor(n: number, born: boolean): number {
  const v = 0.85 / Math.sqrt(Math.max(1, n));
  return Math.min(1, born ? v * 1.35 : v);
}

export const STAMPS = {
  glider: ['.#.', '..#', '###'],
  blinker: ['###'],
  rpentomino: ['.##', '##.', '.#.'],
} as const;
export type StampName = keyof typeof STAMPS;

/** Switches on the cells of `shape` with its top-left at (r0, c0); cells off the board are skipped. Returns the cells newly alive. */
export function stamp(board: Board, shape: readonly string[], r0: number, c0: number): number[] {
  const fresh: number[] = [];
  shape.forEach((line, dr) => {
    [...line].forEach((ch, dc) => {
      const r = r0 + dr;
      const c = c0 + dc;
      if (ch !== '#' || r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
      const i = cellAt(r, c);
      if (board[i] === 0) fresh.push(i);
      board[i] = 1;
    });
  });
  return fresh;
}

/** A random soup of about `density` live cells. */
export function soup(seed: number, density = 0.3): Board {
  const rand = rng(seed);
  const b = createBoard();
  for (let i = 0; i < b.length; i++) b[i] = rand() < density ? 1 : 0;
  return b;
}
