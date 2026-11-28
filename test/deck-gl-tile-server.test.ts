// deck.gl pretend tile server: vector tiles decode, tilesets are well formed, nothing leaves the page
import { MVTLoader } from '@loaders.gl/mvt';
import { describe, expect, it } from 'vitest';
import { ISLAND_CENTER, serveMvt } from '../packages/deck-gl/shared/tile-mvt.ts';
import { serveTiles3d } from '../packages/deck-gl/shared/tile-3d.ts';
import { tileServer } from '../packages/deck-gl/shared/tile-server.ts';
import { exampleSources } from './example-sources.ts';

/** The tile (x, y) of a longitude and latitude at zoom z. */
function tileOf(lng: number, lat: number, z: number): [number, number] {
  const n = 2 ** z;
  const rad = (lat * Math.PI) / 180;
  return [Math.floor(((lng + 180) / 360) * n), Math.floor(((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n)];
}

async function decode(z: number): Promise<{ properties: Record<string, unknown> }[]> {
  const [x, y] = tileOf(ISLAND_CENTER[0], ISLAND_CENTER[1], z);
  const reply = serveMvt([String(z), String(x), `${y}.pbf`]);
  if (!reply || typeof reply.body === 'string' || reply.body instanceof Blob) throw new Error('no tile');
  const data = await MVTLoader.parse(reply.body.buffer, { mvt: { shape: 'geojson', coordinates: 'local', layerProperty: 'layerName' } });
  return data as { properties: Record<string, unknown> }[];
}

describe('vector tiles', () => {
  it('a low-zoom tile has land, roads and places, no buildings', async () => {
    const layers = new Set((await decode(8)).map((f) => f.properties['layerName']));
    expect(layers).toContain('land');
    expect(layers).toContain('roads');
    expect(layers).toContain('places');
    expect(layers).not.toContain('buildings');
  });

  it('a street-level tile has buildings with a height, and roads with a uid but no feature id', async () => {
    const features = await decode(14);
    const buildings = features.filter((f) => f.properties['layerName'] === 'buildings');
    expect(buildings.length).toBeGreaterThan(10);
    expect(buildings.every((f) => typeof f.properties['height'] === 'number')).toBe(true);
    const roads = features.filter((f) => f.properties['layerName'] === 'roads');
    expect(roads.length).toBeGreaterThan(0);
    expect(roads.every((f) => typeof f.properties['uid'] === 'number' && !('id' in f && f['id' as keyof typeof f] !== undefined))).toBe(true);
  });

  it('answers a TileJSON that lists the tiles and layers', () => {
    const reply = serveMvt(['tiles.json']);
    const json = JSON.parse(String(reply?.body));
    expect(json.tiles[0]).toBe('https://tiles.example/vector/{z}/{x}/{y}.pbf');
    expect(json.vector_layers.map((l: { id: string }) => l.id)).toContain('buildings');
  });
});

describe('3D tiles', () => {
  it('the town tileset has three levels and every tile is a b3dm holding a glb', () => {
    const tileset = JSON.parse(String(serveTiles3d(['town', 'tileset.json'])?.body));
    expect(tileset.root.transform).toHaveLength(16);
    expect(tileset.root.children).toHaveLength(4);
    expect(tileset.root.children[0].children).toHaveLength(4);
    for (const [level, i, j] of [[0, 0, 0], [1, 1, 0], [2, 3, 3]] as const) {
      const body = serveTiles3d(['town', String(level), `${i}_${j}.b3dm`])?.body as Uint8Array;
      const view = new DataView(body.buffer);
      expect(new TextDecoder().decode(body.subarray(0, 4))).toBe('b3dm');
      expect(view.getUint32(8, true)).toBe(body.length);
      // The glb starts right after the 28-byte header and the feature table, on an 8-byte boundary.
      const glb = 28 + view.getUint32(12, true) + view.getUint32(16, true);
      expect(glb % 8).toBe(0);
      expect(view.getUint32(glb, true)).toBe(0x46546c67);
    }
  });

  it('the survey tiles are pnts with the points the feature table promises', () => {
    const body = serveTiles3d(['survey', '1', '0_1.pnts'])?.body as Uint8Array;
    const view = new DataView(body.buffer);
    expect(new TextDecoder().decode(body.subarray(0, 4))).toBe('pnts');
    const table = JSON.parse(new TextDecoder().decode(body.subarray(28, 28 + view.getUint32(12, true))));
    expect(table.POINTS_LENGTH * 12).toBeLessThanOrEqual(view.getUint32(16, true));
    expect(table.POINTS_LENGTH).toBeGreaterThan(1000);
  });

  it('refuses a tile out of range', () => {
    expect(serveTiles3d(['town', '2', '4_0.b3dm'])).toBeNull();
    expect(serveTiles3d(['town', '3', '0_0.b3dm'])).toBeNull();
  });
});

describe('the server', () => {
  it('refuses a host that is not a pretend one, and answers an unknown route 404', async () => {
    await expect(tileServer.fetch('https://example.com/vector/0/0/0.pbf')).rejects.toThrow(TypeError);
    expect((await tileServer.fetch('https://tiles.example/nothing/here')).status).toBe(404);
  });
});

// The new tile examples stay offline: only https://tiles.example URLs, and no fetch of their own.
describe('tile examples make no network requests', () => {
  const files = exampleSources('deck-gl').filter(([name]) => /^(mvt-|terrain-tiled-|tile-3d-|wms-)/.test(name));

  it('there are examples to check', () => expect(files.length).toBeGreaterThan(10));

  it.each(files)('%s', (_name, src) => {
    const code = src.replace(/^\s*\/\/.*$/gm, '');
    expect(code).not.toMatch(/\bfetch\s*\(/);
    for (const m of code.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) {
      expect((m[1] ?? '').toLowerCase(), `${m[0]} is not a tiles.example URL`).toBe('tiles.example');
    }
  });
});
