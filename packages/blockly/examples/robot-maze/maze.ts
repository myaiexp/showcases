// A seeded perfect maze and its canvas drawing, the robot's world

/** Open sides of a cell, as bits. */
export const N = 1;
export const E = 2;
export const S = 4;
export const W = 8;
const STEP: Record<number, [number, number]> = { [N]: [0, -1], [E]: [1, 0], [S]: [0, 1], [W]: [-1, 0] };
const OPPOSITE: Record<number, number> = { [N]: S, [E]: W, [S]: N, [W]: E };
/** Headings in clockwise order: turning right moves one place along. */
export const HEADINGS = [N, E, S, W];

export interface Maze {
  cols: number;
  rows: number;
  open: number[];
  goal: [number, number];
}

/** Depth-first carving from the top-left corner: every cell reachable by one path. */
export function makeMaze(cols: number, rows: number, seed: number): Maze {
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const open = new Array<number>(cols * rows).fill(0);
  const seen = new Set<number>([0]);
  const stack = [0];
  while (stack.length) {
    const cell = stack[stack.length - 1]!;
    const cx = cell % cols;
    const cy = Math.floor(cell / cols);
    const exits = HEADINGS.filter((d) => {
      const [dx, dy] = STEP[d]!;
      const nx = cx + dx;
      const ny = cy + dy;
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen.has(ny * cols + nx);
    });
    if (!exits.length) {
      stack.pop();
      continue;
    }
    const d = exits[Math.floor(rand() * exits.length)]!;
    const [dx, dy] = STEP[d]!;
    const next = (cy + dy) * cols + cx + dx;
    open[cell]! |= d;
    open[next]! |= OPPOSITE[d]!;
    seen.add(next);
    stack.push(next);
  }
  return { cols, rows, open, goal: [cols - 1, rows - 1] };
}

/** Whether the robot at (x, y) can move one cell towards heading `d`. */
export function canMove(maze: Maze, x: number, y: number, d: number): boolean {
  return (maze.open[y * maze.cols + x]! & d) !== 0;
}

export function step(x: number, y: number, d: number): [number, number] {
  const [dx, dy] = STEP[d]!;
  return [x + dx, y + dy];
}

/** Walls, the goal flag, the trail so far, and the robot as a triangle pointing its way. */
export function drawMaze(g: CanvasRenderingContext2D, maze: Maze, robot: { x: number; y: number; d: number }, trail: [number, number][]) {
  const { cols, rows } = maze;
  const cell = Math.floor(Math.min(g.canvas.width / cols, g.canvas.height / rows));
  const ox = (g.canvas.width - cell * cols) / 2;
  const oy = (g.canvas.height - cell * rows) / 2;
  g.fillStyle = '#0b0d12';
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  const centre = (x: number, y: number) => [ox + (x + 0.5) * cell, oy + (y + 0.5) * cell] as const;

  g.fillStyle = '#1f6f4a';
  const [gx, gy] = centre(...maze.goal);
  g.fillRect(gx - cell * 0.4, gy - cell * 0.4, cell * 0.8, cell * 0.8);

  g.strokeStyle = '#38bdf8';
  g.lineWidth = cell * 0.18;
  g.lineJoin = g.lineCap = 'round';
  g.beginPath();
  trail.forEach(([x, y], i) => (i ? g.lineTo(...centre(x, y)) : g.moveTo(...centre(x, y))));
  g.stroke();

  g.strokeStyle = '#c9d1e0';
  g.lineWidth = Math.max(2, cell * 0.08);
  g.beginPath();
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const o = maze.open[y * cols + x]!;
      const l = ox + x * cell;
      const t = oy + y * cell;
      if (!(o & N)) (g.moveTo(l, t), g.lineTo(l + cell, t));
      if (!(o & W)) (g.moveTo(l, t), g.lineTo(l, t + cell));
      if (y === rows - 1 && !(o & S)) (g.moveTo(l, t + cell), g.lineTo(l + cell, t + cell));
      if (x === cols - 1 && !(o & E)) (g.moveTo(l + cell, t), g.lineTo(l + cell, t + cell));
    }
  }
  g.stroke();

  const [rx, ry] = centre(robot.x, robot.y);
  const angle = (HEADINGS.indexOf(robot.d) - 1) * (Math.PI / 2);
  g.save();
  g.translate(rx, ry);
  g.rotate(angle);
  g.fillStyle = '#fbbf24';
  g.beginPath();
  g.moveTo(cell * 0.34, 0);
  g.lineTo(-cell * 0.26, -cell * 0.26);
  g.lineTo(-cell * 0.26, cell * 0.26);
  g.closePath();
  g.fill();
  g.restore();
}
