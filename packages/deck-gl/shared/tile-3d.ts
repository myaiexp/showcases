// 3D Tiles route: a b3dm town in three levels, and a pnts survey
import { seeded } from './data.ts';
import { TERRAIN_CENTER } from './geo-layers-art.ts';
import { ISLAND_CENTER } from './tile-mvt.ts';
import type { Reply } from './tile-server.ts';
import { terrainHeight } from './tile-terrain.ts';
import { addBox, buildGlb, container, enuTransform, localBox, type Primitive, type TileJson } from './tile-3d-formats.ts';

/**
 * Two tilesets, both made here and served from https://tiles.example/3d/:
 * - `town/tileset.json`: Seed Island's town in three levels of detail (b3dm tiles holding a
 *   glTF each, refine REPLACE). The root `transform` puts the tileset's local east-north-up
 *   frame on the globe at the town.
 * - `survey/tileset.json`: a point cloud of the massif (pnts tiles, refine ADD).
 */

// ---- the town -------------------------------------------------------------------------

/** Cells in the town grid per side, and each cell's size in metres. */
const CELLS = 12;
const CELL = 100;
const HALF = (CELLS * CELL) / 2;

/** Levels of the town: 1 root tile, 4 below it, 16 leaves. */
export const TOWN_LEVELS = 3;
/** Geometric error, metres, of a tile at each level; the leaves have none. */
const TOWN_ERROR = [260, 90, 0];
/** Tint of a tile's blocks at the two coarse levels, so the detail showing is plain to see. */
const TOWN_TINT: [number, number, number][] = [[110, 150, 215], [95, 190, 165]];
const LEAF_TINTS: [number, number, number][] = [[235, 170, 105], [222, 128, 118], [240, 214, 150], [176, 168, 222]];

/** Building height, metres, for a cell: tall near the centre. Seeded, so it never changes. */
function cellHeight(i: number, j: number): number {
  const rand = seeded(i * 131 + j * 17 + 5);
  const x = (i + 0.5) * CELL - HALF;
  const y = (j + 0.5) * CELL - HALF;
  return Math.round(12 + 120 * Math.exp(-((Math.hypot(x, y) / 380) ** 2)) * (0.35 + rand() * 0.8) + rand() * 10);
}

/** Cells covered by tile (level, i, j): [first column, first row, size]. */
function region(level: number, i: number, j: number): [number, number, number] {
  const size = CELLS / 2 ** level;
  return [i * size, j * size, size];
}

function townTile(level: number, i: number, j: number): Reply {
  const [c0, r0, size] = region(level, i, j);
  const prims: Primitive[] = [];
  const prim = (color: [number, number, number]): Primitive => {
    const p: Primitive = { positions: [], normals: [], indices: [], color };
    prims.push(p);
    return p;
  };
  const meanHeight = (c: number, r: number, s: number): number => {
    let sum = 0;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) sum += cellHeight(c + a, r + b);
    return sum / (s * s);
  };
  const toLocal = (c: number, r: number): [number, number] => [c * CELL - HALF, r * CELL - HALF];
  if (level === 0) {
    // One block for the whole town.
    const [x, y] = toLocal(c0, r0);
    addBox(prim(TOWN_TINT[0]!), x + 20, x + size * CELL - 20, y + 20, y + size * CELL - 20, meanHeight(c0, r0, size) * 0.9);
  } else if (level === 1) {
    // Four blocks, one per quarter.
    const p = prim(TOWN_TINT[1]!);
    const half = size / 2;
    for (let a = 0; a < 2; a++) {
      for (let b = 0; b < 2; b++) {
        const [x, y] = toLocal(c0 + a * half, r0 + b * half);
        addBox(p, x + 12, x + half * CELL - 12, y + 12, y + half * CELL - 12, meanHeight(c0 + a * half, r0 + b * half, half));
      }
    }
  } else {
    // Every building.
    const ps = LEAF_TINTS.map((c) => prim(c));
    for (let a = 0; a < size; a++) {
      for (let b = 0; b < size; b++) {
        const [x, y] = toLocal(c0 + a, r0 + b);
        const rand = seeded((c0 + a) * 977 + (r0 + b) * 31);
        const w = 15 + rand() * 11;
        const d = 15 + rand() * 11;
        const cx = x + CELL / 2 + (rand() - 0.5) * 10;
        const cy = y + CELL / 2 + (rand() - 0.5) * 10;
        addBox(ps[Math.floor(rand() * ps.length)]!, cx - w, cx + w, cy - d, cy + d, cellHeight(c0 + a, r0 + b));
      }
    }
  }
  return { body: container('b3dm', { BATCH_LENGTH: 0 }, new Uint8Array(0), buildGlb(prims)), type: 'application/octet-stream' };
}

function townNode(level: number, i: number, j: number): TileJson {
  const [c0, r0, size] = region(level, i, j);
  const cx = (c0 + size / 2) * CELL - HALF;
  const cy = (r0 + size / 2) * CELL - HALF;
  let top = 0;
  for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) top = Math.max(top, cellHeight(c0 + a, r0 + b));
  const node: TileJson = {
    boundingVolume: { box: localBox(cx, cy, (size * CELL) / 2, (size * CELL) / 2, top) },
    geometricError: TOWN_ERROR[level]!,
    content: { uri: `${level}/${i}_${j}.b3dm` },
  };
  if (level < TOWN_LEVELS - 1) {
    node.children = [];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) node.children.push(townNode(level + 1, i * 2 + a, j * 2 + b));
  }
  return node;
}

function townTileset(): object {
  const root = townNode(0, 0, 0);
  root.transform = enuTransform(ISLAND_CENTER[0], ISLAND_CENTER[1]);
  root.refine = 'REPLACE';
  return { asset: { version: '1.0' }, geometricError: 400, root };
}

// ---- the survey -----------------------------------------------------------------------

/** Half the survey's extent east-west and north-south, metres (the massif's bounds). */
const SURVEY_HALF_X = 23000;
const SURVEY_HALF_Y = 27800;
const SURVEY_ERROR = [9000, 3600, 0];
const POINTS_PER_TILE = 5000;
const SURVEY_TOP = 2600;

/** Tile (level, i, j) of the survey covers a 2^level by 2^level quarter of the extent. */
function surveyArea(level: number, i: number, j: number): [number, number, number, number] {
  const n = 2 ** level;
  const w = (SURVEY_HALF_X * 2) / n;
  const h = (SURVEY_HALF_Y * 2) / n;
  return [-SURVEY_HALF_X + i * w, -SURVEY_HALF_Y + j * h, w, h];
}

function surveyTile(level: number, i: number, j: number): Reply {
  const [x0, y0, w, h] = surveyArea(level, i, j);
  const rand = seeded(level * 7919 + i * 613 + j * 29 + 3);
  const pts: number[] = [];
  const east = 111320 * Math.cos((TERRAIN_CENTER[1] * Math.PI) / 180);
  for (let k = 0; k < POINTS_PER_TILE * 4 && pts.length < POINTS_PER_TILE * 3; k++) {
    const x = x0 + rand() * w;
    const y = y0 + rand() * h;
    const z = terrainHeight(TERRAIN_CENTER[0] + x / east, TERRAIN_CENTER[1] + y / 110574);
    // Skip the flat floor so only the massif is a cloud.
    if (z < 25) continue;
    pts.push(x, y, z);
  }
  const positions = new Float32Array(pts);
  const table = { POINTS_LENGTH: pts.length / 3, POSITION: { byteOffset: 0 } };
  return { body: container('pnts', table, new Uint8Array(positions.buffer)), type: 'application/octet-stream' };
}

function surveyNode(level: number, i: number, j: number): TileJson {
  const [x0, y0, w, h] = surveyArea(level, i, j);
  const node: TileJson = {
    boundingVolume: { box: localBox(x0 + w / 2, y0 + h / 2, w / 2, h / 2, SURVEY_TOP) },
    geometricError: SURVEY_ERROR[level]!,
    content: { uri: `${level}/${i}_${j}.pnts` },
  };
  if (level < 2) {
    node.children = [];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) node.children.push(surveyNode(level + 1, i * 2 + a, j * 2 + b));
  }
  return node;
}

function surveyTileset(): object {
  const root = surveyNode(0, 0, 0);
  root.transform = enuTransform(TERRAIN_CENTER[0], TERRAIN_CENTER[1]);
  root.refine = 'ADD';
  return { asset: { version: '1.0' }, geometricError: 12000, root };
}

/** `/3d/town/…` and `/3d/survey/…`: `tileset.json` and `{level}/{i}_{j}.b3dm|pnts`. */
export function serveTiles3d(path: string[]): Reply | null {
  const [set, ...rest] = path;
  if (set !== 'town' && set !== 'survey') return null;
  if (rest.length === 1 && rest[0] === 'tileset.json') return { body: JSON.stringify(set === 'town' ? townTileset() : surveyTileset()), type: 'application/json' };
  const m = /^(\d+)_(\d+)\.(b3dm|pnts)$/.exec(rest[1] ?? '');
  const level = Number(rest[0]);
  if (rest.length !== 2 || !m || !Number.isInteger(level) || level < 0 || level > 2) return null;
  const [i, j] = [Number(m[1]), Number(m[2])];
  if (i >= 2 ** level || j >= 2 ** level) return null;
  if (set === 'town' && m[3] === 'b3dm') return townTile(level, i, j);
  if (set === 'survey' && m[3] === 'pnts') return surveyTile(level, i, j);
  return null;
}
