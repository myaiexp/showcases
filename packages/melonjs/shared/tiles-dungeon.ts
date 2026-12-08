// Sample tileset art and a Tiled JSON map written in code (sample data only)
import { makeCanvas } from './art-props.ts';

/** Local ids in the painted tileset; the map's global id is firstgid (1) + id. */
export const T = { grass: 0, stone: 1, wall: 2, water: 3, lava: 4, lit: 5, door: 6, chest: 7, coin: 8, tree: 9 } as const;
export const TILE = 32;
export const COLS = 8;
const ROWS = 2;

export const gid = (id: number): number => id + 1;

/** One painted tileset image: 8 x 2 tiles of 32px, the ids listed in T. */
export function paintTileset(): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(COLS * TILE, ROWS * TILE);
  const cell = (id: number, fn: (x: number, y: number) => void) => fn((id % COLS) * TILE, Math.floor(id / COLS) * TILE);
  const speckle = (x: number, y: number, color: string, n: number, seed: number) => {
    g.fillStyle = color;
    for (let i = 0; i < n; i++) g.fillRect(x + ((i * 37 + seed * 11) % 29) + 1, y + ((i * 53 + seed * 7) % 29) + 1, 2, 2);
  };
  cell(T.grass, (x, y) => {
    g.fillStyle = '#4c9a3c';
    g.fillRect(x, y, TILE, TILE);
    speckle(x, y, '#3a7d2e', 14, 1);
    speckle(x, y, '#6cbd55', 8, 2);
  });
  cell(T.stone, (x, y) => {
    g.fillStyle = '#7b7f8c';
    g.fillRect(x, y, TILE, TILE);
    g.strokeStyle = '#5d606b';
    g.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
    speckle(x, y, '#9a9ead', 6, 3);
  });
  cell(T.wall, (x, y) => {
    g.fillStyle = '#7a3b2e';
    g.fillRect(x, y, TILE, TILE);
    g.fillStyle = '#a45a46';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) g.fillRect(x + c * 16 + (r % 2) * 8 + 1, y + r * 8 + 1, 14, 6);
  });
  cell(T.water, (x, y) => {
    g.fillStyle = '#2a63b8';
    g.fillRect(x, y, TILE, TILE);
    g.strokeStyle = '#6fa6ee';
    g.lineWidth = 2;
    for (const yy of [9, 21]) {
      g.beginPath();
      g.moveTo(x + 2, y + yy);
      g.quadraticCurveTo(x + 10, y + yy - 5, x + 16, y + yy);
      g.quadraticCurveTo(x + 22, y + yy + 5, x + 30, y + yy);
      g.stroke();
    }
  });
  cell(T.lava, (x, y) => {
    g.fillStyle = '#c4350f';
    g.fillRect(x, y, TILE, TILE);
    speckle(x, y, '#ffae33', 12, 4);
    speckle(x, y, '#ffe27a', 4, 5);
  });
  cell(T.lit, (x, y) => {
    g.fillStyle = '#c9c37a';
    g.fillRect(x, y, TILE, TILE);
    g.strokeStyle = '#fff3a6';
    g.lineWidth = 3;
    g.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
  });
  cell(T.door, (x, y) => {
    g.fillStyle = '#7b7f8c';
    g.fillRect(x, y, TILE, TILE);
    g.fillStyle = '#6b4423';
    g.fillRect(x + 6, y + 3, 20, 29);
    g.fillStyle = '#ffd24a';
    g.fillRect(x + 21, y + 17, 3, 3);
  });
  cell(T.chest, (x, y) => {
    g.fillStyle = '#7b7f8c';
    g.fillRect(x, y, TILE, TILE);
    g.fillStyle = '#8b5a2b';
    g.fillRect(x + 4, y + 9, 24, 17);
    g.fillStyle = '#ffd24a';
    g.fillRect(x + 4, y + 15, 24, 3);
    g.fillRect(x + 14, y + 14, 4, 6);
  });
  cell(T.coin, (x, y) => {
    g.fillStyle = 'rgba(0,0,0,0)';
    g.clearRect(x, y, TILE, TILE);
    g.fillStyle = '#e8a90f';
    g.beginPath();
    g.arc(x + 16, y + 16, 11, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffe27a';
    g.beginPath();
    g.arc(x + 16, y + 16, 7, 0, Math.PI * 2);
    g.fill();
  });
  cell(T.tree, (x, y) => {
    g.fillStyle = '#4c9a3c';
    g.fillRect(x, y, TILE, TILE);
    g.fillStyle = '#6b4423';
    g.fillRect(x + 14, y + 18, 5, 12);
    g.fillStyle = '#1f6b34';
    g.beginPath();
    g.arc(x + 16, y + 14, 12, 0, Math.PI * 2);
    g.fill();
  });
  return canvas;
}

/** A tileset entry of a Tiled JSON map: image by file name, tile kinds as custom properties. */
export function tilesetJson(imageName = 'tiles.png', firstgid = 1): object {
  const kinds: Record<number, string> = {
    [T.grass]: 'grass',
    [T.stone]: 'floor',
    [T.wall]: 'wall',
    [T.water]: 'water',
    [T.lava]: 'lava',
    [T.lit]: 'floor-lit',
    [T.door]: 'door',
    [T.chest]: 'chest',
  };
  return {
    firstgid,
    name: 'tiles',
    image: imageName,
    imagewidth: COLS * TILE,
    imageheight: ROWS * TILE,
    tilewidth: TILE,
    tileheight: TILE,
    tilecount: COLS * ROWS,
    columns: COLS,
    margin: 0,
    spacing: 0,
    tiles: Object.entries(kinds).map(([id, kind]) => ({
      id: Number(id),
      properties: [{ name: 'kind', type: 'string', value: kind }],
    })),
  };
}

/** Width and height of the sample map, in tiles: 20 x 11 fits a 640 x 360 view. */
export const MAP_COLS = 20;
export const MAP_ROWS = 11;

/** The sample room: stone floor, a pond, a lava strip, walls round the edge, chests and a door. */
export function roomGrid(): number[] {
  const rows: number[] = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      let id: number = T.stone;
      const edge = r === 0 || c === 0 || r === MAP_ROWS - 1 || c === MAP_COLS - 1;
      if (edge) id = T.wall;
      else if (c >= 3 && c <= 6 && r >= 3 && r <= 6) id = T.water;
      else if (c >= 11 && c <= 15 && r === 7) id = T.lava;
      else if (c >= 9 && c <= 17 && r >= 2 && r <= 4) id = T.grass;
      rows.push(gid(id));
    }
  }
  rows[(MAP_ROWS - 1) * MAP_COLS + 10] = gid(T.door);
  rows[2 * MAP_COLS + 2] = gid(T.chest);
  rows[8 * MAP_COLS + 17] = gid(T.chest);
  return rows;
}

/** A complete orthogonal Tiled JSON map, as the object a "tmx" asset takes inline in `data`. */
export function roomMap(extraLayers: object[] = []): Record<string, unknown> {
  return {
    type: 'map',
    version: '1.10',
    tiledversion: '1.10.0',
    orientation: 'orthogonal',
    renderorder: 'right-down',
    infinite: false,
    width: MAP_COLS,
    height: MAP_ROWS,
    tilewidth: TILE,
    tileheight: TILE,
    nextlayerid: 10,
    nextobjectid: 100,
    properties: [{ name: 'title', type: 'string', value: 'Sample room' }],
    tilesets: [tilesetJson()],
    layers: [
      {
        id: 1,
        type: 'tilelayer',
        name: 'ground',
        x: 0,
        y: 0,
        width: MAP_COLS,
        height: MAP_ROWS,
        opacity: 1,
        visible: true,
        data: roomGrid(),
      },
      ...extraLayers,
    ],
  };
}
