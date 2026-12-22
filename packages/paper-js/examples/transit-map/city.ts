// Seeded city generator: lines routed on an octilinear grid, with stations and interchanges
import { seeded } from '@/random.ts';
import { LINE_COLORS, cityName, stationNames, type Rand } from './names.ts';

export interface Node {
  x: number;
  y: number;
}
export interface Line {
  id: number;
  color: string;
  chip: string;
  /** The line under construction: dashed, not routable, with hollow stops. */
  building: boolean;
  nodes: Node[];
  /** Station ids in order along the line (empty while under construction). */
  stops: number[];
  hollow: Node[];
}
export interface Station {
  id: number;
  name: string;
  node: Node;
  lines: number[];
  /** An interchange or a terminus: always labelled. */
  major: boolean;
}
export interface City {
  name: string;
  cols: number;
  rows: number;
  lines: Line[];
  stations: Station[];
  river: { vertical: boolean; at: number[] };
}
export interface Spec {
  seed: number;
  cols: number;
  rows: number;
  /** Operational lines; the generator adds one under construction if it fits. */
  lines: number;
  /** Grid nodes lines must keep off (the legend's corner). */
  blocked: (x: number, y: number) => boolean;
}

/** Eight headings, 45 degrees apart, y down: E, SE, S, SW, W, NW, N, NE. */
const DIRS: readonly (readonly [number, number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const nk = (x: number, y: number): string => `${x},${y}`;
const ek = (ax: number, ay: number, bx: number, by: number): string =>
  ax < bx || (ax === bx && ay < by) ? `${ax},${ay}-${bx},${by}` : `${bx},${by}-${ax},${ay}`;
/** A diagonal step's cell and slant, so the opposite slant (a crossing between nodes) can be refused. */
const dk = (x: number, y: number, dx: number, dy: number, flip = false): string =>
  `${Math.min(x, x + dx)},${Math.min(y, y + dy)}${(dx * dy > 0) !== flip ? 'a' : 'b'}`;

interface Occ {
  nodes: Map<string, number[]>;
  edges: Set<string>;
  diag: Set<string>;
}
const newOcc = (): Occ => ({ nodes: new Map(), edges: new Set(), diag: new Set() });
const crowd = (occ: Occ, x: number, y: number): number => occ.nodes.get(nk(x, y))?.length ?? 0;

function startNode(b: number, r: Rand, { cols, rows }: Spec): Node {
  const ri = (lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
  switch (b) {
    case 0:
      return { x: ri(0, 1), y: ri(1, rows - 2) };
    case 2:
      return { x: ri(1, cols - 2), y: ri(0, 1) };
    case 1:
      return r() < 0.5 ? { x: 0, y: ri(0, Math.floor(rows / 2)) } : { x: ri(0, Math.floor(cols * 0.45)), y: 0 };
    default:
      return r() < 0.5 ? { x: cols - 1, y: ri(0, Math.floor(rows / 2)) } : { x: ri(Math.ceil(cols * 0.55), cols - 1), y: 0 };
  }
}

/**
 * One line from an edge, heading `b` in the main, with short jogs of 45 degrees that return to the
 * main heading. It never reuses an edge, never crosses another line between nodes, and never
 * passes through a node three lines already share.
 */
function walk(b: number, r: Rand, spec: Spec, occ: Occ): Node[] {
  const s = startNode(b, r, spec);
  if (spec.blocked(s.x, s.y) || crowd(occ, s.x, s.y) >= 2) return [];
  const nodes = [s];
  const mine = new Set([nk(s.x, s.y)]);
  const diag = new Set<string>();
  const step = (h: number): boolean => {
    const cur = nodes[nodes.length - 1]!;
    const [dx, dy] = DIRS[h]!;
    const x = cur.x + dx;
    const y = cur.y + dy;
    if (x < 0 || y < 0 || x >= spec.cols || y >= spec.rows || spec.blocked(x, y)) return false;
    if (mine.has(nk(x, y)) || crowd(occ, x, y) >= 2 || occ.edges.has(ek(cur.x, cur.y, x, y))) return false;
    if (dx !== 0 && dy !== 0) {
      const opp = dk(cur.x, cur.y, dx, dy, true);
      if (occ.diag.has(opp) || diag.has(opp)) return false;
      diag.add(dk(cur.x, cur.y, dx, dy));
    }
    nodes.push({ x, y });
    mine.add(nk(x, y));
    return true;
  };
  let dir = b;
  for (let leg = 0; leg < 30; leg++) {
    const jog = (b + (r() < 0.5 ? 1 : 7)) % 8;
    const other = jog === (b + 1) % 8 ? (b + 7) % 8 : (b + 1) % 8;
    const order = dir !== b ? (r() < 0.85 ? [b, jog, other] : [dir, b, jog]) : r() < 0.4 ? [b, jog, other] : [jog, other, b];
    let moved = 0;
    for (const h of order) {
      const k = h === b ? 2 + Math.floor(r() * 4) : 1 + Math.floor(r() * 3);
      while (moved < k && step(h)) moved++;
      if (moved > 0) {
        dir = h;
        break;
      }
    }
    if (moved === 0) break;
  }
  return nodes;
}

function commit(occ: Occ, id: number, nodes: Node[]): void {
  nodes.forEach((n, i) => {
    const key = nk(n.x, n.y);
    occ.nodes.set(key, [...(occ.nodes.get(key) ?? []), id]);
    const p = nodes[i - 1];
    if (!p) return;
    occ.edges.add(ek(p.x, p.y, n.x, n.y));
    if (p.x !== n.x && p.y !== n.y) occ.diag.add(dk(p.x, p.y, n.x - p.x, n.y - p.y));
  });
}

function connected(lines: Line[]): boolean {
  const reach = new Set([0]);
  for (let moved = true; moved; ) {
    moved = false;
    for (const a of lines) {
      if (reach.has(a.id)) continue;
      const hit = lines.some((b) => reach.has(b.id) && b.nodes.some((n) => a.nodes.some((m) => m.x === n.x && m.y === n.y)));
      if (hit) {
        reach.add(a.id);
        moved = true;
      }
    }
  }
  return reach.size === lines.length;
}

const BASES = [0, 2, 1, 3, 0, 2, 1];
const minSteps = (b: number, { cols, rows }: Spec, f: number): number =>
  Math.max(4, Math.floor(f * ((b === 0 ? cols : b === 2 ? rows : Math.min(cols, rows)) - 1)));

function addLine(lines: Line[], occ: Occ, spec: Spec, r: Rand, base: number, f: number, building: boolean): boolean {
  for (let t = 0; t < 40; t++) {
    const nodes = walk(base, r, spec, occ);
    if (nodes.length - 1 < minSteps(base, spec, f)) continue;
    const id = lines.length;
    commit(occ, id, nodes);
    lines.push({ id, color: LINE_COLORS[building ? 6 : id]!, chip: String(id + 1), building, nodes, stops: [], hollow: [] });
    return true;
  }
  return false;
}

export function generateCity(spec: Spec): City {
  const r = seeded(spec.seed);
  const name = cityName(r);
  let lines: Line[] = [];
  let occ = newOcc();
  for (let attempt = 0; attempt < 150; attempt++) {
    const want = attempt < 60 ? spec.lines : Math.max(3, spec.lines - 1);
    occ = newOcc();
    lines = [];
    for (let i = 0; i < want; i++) if (!addLine(lines, occ, spec, r, BASES[i % BASES.length]!, 0.7, false)) break;
    if (lines.length === want && connected(lines)) break;
  }

  // Stations: termini and shared nodes always, the rest every two or three steps.
  const byKey = new Map<string, Station>();
  const stations: Station[] = [];
  for (const line of lines) {
    const ns = line.nodes;
    const forced = ns.map((n, i) => i === 0 || i === ns.length - 1 || crowd(occ, n.x, n.y) > 1);
    let last = 0;
    let gap = 2;
    ns.forEach((n, i) => {
      let place = forced[i]!;
      if (!place && i - last >= gap) {
        let j = i + 1;
        while (j < ns.length && !forced[j]) j++;
        place = j - i >= 2;
      }
      if (!place) return;
      const key = nk(n.x, n.y);
      let st = byKey.get(key);
      if (!st) {
        st = { id: stations.length, name: '', node: n, lines: [], major: false };
        byKey.set(key, st);
        stations.push(st);
      }
      st.lines.push(line.id);
      line.stops.push(st.id);
      last = i;
      gap = r() < 0.7 ? 2 : 3;
    });
  }
  const names = stationNames(r, stations.length);
  for (const st of stations) {
    st.name = names[st.id]!;
    st.major = st.lines.length > 1 || lines.some((l) => l.stops[0] === st.id || l.stops[l.stops.length - 1] === st.id);
  }

  // The line under construction may cross others, but is never an interchange.
  if (addLine(lines, occ, spec, r, BASES[Math.floor(r() * 4)]!, 0.6, true)) {
    const b = lines[lines.length - 1]!;
    b.hollow = b.nodes.filter((n, i) => (i % 2 === 0 || i === b.nodes.length - 1) && !byKey.has(nk(n.x, n.y)) && crowd(occ, n.x, n.y) === 1);
  }

  const vertical = r() < 0.3;
  let level = 0.35 + r() * 0.3;
  const at = Array.from({ length: 6 }, () => (level = Math.min(0.8, Math.max(0.2, level + (r() - 0.5) * 0.4))));
  return { name, cols: spec.cols, rows: spec.rows, lines, stations, river: { vertical, at } };
}
