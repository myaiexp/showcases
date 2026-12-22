// deck.gl tiled layers stay offline: every one routes its loads to the pretend tile server
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseAst } from 'vite';
import { describe, expect, it } from 'vitest';
import { terrainLoadOptions } from '../packages/deck-gl/shared/geo-layers-terrain.ts';
import { mvtLoadOptions, terrainTileLoadOptions } from '../packages/deck-gl/shared/tile-loaders.ts';
import { tileLoadOptions, tileServer } from '../packages/deck-gl/shared/tile-server.ts';
import { exampleSources } from './example-sources.ts';
import { stripComments } from './source-text.ts';

/**
 * Why a parse and not a mount: deck.gl only reaches its loaders once a WebGL device draws,
 * which vitest's Node run has none of. The leak this guards against is a layer built without
 * the helpers' loadOptions: loaders.gl then fetches tiles from the network and its workers
 * from unpkg. So every tiled layer must pass `loadOptions` inline, built from a helper below.
 */
const SERVER_HELPERS = ['tileLoadOptions', 'mvtLoadOptions', 'terrainTileLoadOptions'];
/** Bundles a loader's worker but sends no request through the server: for layers fed data: URLs. */
const WORKER_HELPERS = ['terrainLoadOptions'];
const LOADING_LAYERS = new Set(['MVTLayer', 'TerrainLayer', 'Tile3DLayer', 'WMSLayer', '_WMSLayer']);

interface Node {
  type: string;
  start: number;
  end: number;
  [key: string]: unknown;
}

function walk(node: unknown, visit: (n: Node) => void): void {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) return node.forEach((child) => walk(child, visit));
  const n = node as Node;
  if (typeof n.type === 'string') visit(n);
  for (const value of Object.values(n)) if (value && typeof value === 'object') walk(value, visit);
}

interface LayerCall {
  where: string;
  layer: string;
  /** Property names of the props object literal, or null when props are not one. */
  keys: string[] | null;
  /** Source text of the loadOptions value, and of the whole props object. */
  loadOptions: string | undefined;
  props: string;
}

function layerCalls(name: string, code: string): LayerCall[] {
  const calls: LayerCall[] = [];
  walk(parseAst(code, { lang: 'ts' }), (n) => {
    const callee = n['callee'] as Node & { name?: string };
    if (n.type !== 'NewExpression' || callee.type !== 'Identifier') return;
    if (!LOADING_LAYERS.has(callee.name ?? '') && callee.name !== 'TileLayer') return;
    const arg = (n['arguments'] as Node[])[0];
    const line = code.slice(0, n.start).split('\n').length;
    const props = arg ? code.slice(arg.start, arg.end) : '';
    const entries = arg?.type === 'ObjectExpression' ? (arg['properties'] as Node[]) : null;
    const keyOf = (p: Node): string => {
      const key = p['key'] as (Node & { name?: string; value?: unknown }) | undefined;
      return p.type === 'SpreadElement' ? '...' : String(key?.name ?? key?.value);
    };
    const lo = entries?.find((p) => keyOf(p) === 'loadOptions');
    const value = lo?.['value'] as Node | undefined;
    calls.push({
      where: `${name}:${line} ${callee.name}`,
      layer: callee.name ?? '',
      keys: entries?.map(keyOf) ?? null,
      loadOptions: value && code.slice(value.start, value.end),
      props,
    });
  });
  return calls;
}

const uses = (text: string | undefined, names: string[]): boolean =>
  names.some((name) => new RegExp(`\\b${name}\\b`).test(text ?? ''));

const calls = exampleSources('deck-gl').flatMap(([name, src]) => layerCalls(name, src));

describe('every tiled layer in the deck.gl examples', () => {
  it('there are layers to check', () => expect(calls.filter((c) => LOADING_LAYERS.has(c.layer)).length).toBeGreaterThan(15));

  it.each(calls.filter((c) => LOADING_LAYERS.has(c.layer)).map((c) => [c.where, c] as const))(
    '%s passes loadOptions from a helper',
    (_where, c) => {
      expect(c.keys, 'write the props as an object literal, so this test can read them').not.toBeNull();
      expect(c.loadOptions, 'no loadOptions: loaders.gl would fetch from the network').toBeDefined();
      expect(uses(c.loadOptions, [...SERVER_HELPERS, ...WORKER_HELPERS]), c.loadOptions).toBe(true);
      if (/https?:\/\//.test(c.props)) {
        expect(uses(c.loadOptions, SERVER_HELPERS), `${c.loadOptions} does not route URLs to the tile server`).toBe(true);
      }
    },
  );

  it.each(calls.filter((c) => c.layer === 'TileLayer').map((c) => [c.where, c] as const))(
    '%s loads its own tiles or goes through the tile server',
    (_where, c) => {
      // TileLayer's default getTileData fetches `data` with plain fetch.
      expect(c.keys?.includes('getTileData') || uses(c.loadOptions, SERVER_HELPERS), c.props.slice(0, 80)).toBe(true);
    },
  );
});

describe('the load option helpers', () => {
  it.each([
    ['tileLoadOptions', tileLoadOptions()],
    ['mvtLoadOptions', mvtLoadOptions()],
    ['terrainTileLoadOptions', terrainTileLoadOptions()],
  ] as const)('%s hands the server to both places loaders.gl reads fetch from', (_name, options) => {
    expect(options.fetch).toBe(tileServer.fetch);
    expect(options.core.fetch).toBe(tileServer.fetch);
  });

  it.each([
    ['mvtLoadOptions', mvtLoadOptions().mvt.workerUrl],
    ['terrainTileLoadOptions', terrainTileLoadOptions().terrain.workerUrl],
    ['terrainLoadOptions', terrainLoadOptions.terrain.workerUrl],
  ])('%s bundles its worker instead of loading it from a CDN', (_name, url) => {
    expect(url).toMatch(/^\/.*worker\.js/);
  });
});

/** Example files of the tile examples, and the shared modules behind them. */
function tileSources(): [string, string][] {
  const shared = join(import.meta.dirname, '../packages/deck-gl/shared');
  const sharedFiles = readdirSync(shared)
    .filter((f) => /^(tile-.*|geo-layers-terrain)\.ts$/.test(f))
    .map((f): [string, string] => [`shared/${f}`, readFileSync(join(shared, f), 'utf8')]);
  const examples = exampleSources('deck-gl').filter(([name]) => /^(mvt-|terrain-tiled-|tile-3d-|wms-)/.test(name));
  return [...examples, ...sharedFiles];
}

describe('tile examples and their shared modules make no network requests', () => {
  const files = tileSources();

  it('there are files to check', () => expect(files.length).toBeGreaterThan(15));

  it.each(files)('%s', (name, src) => {
    const code = stripComments(src).replace(/xmlns(:\w+)?="[^"]*"/g, '');
    // The server itself is the one fetch-shaped thing allowed: it answers, it never calls out.
    if (name !== 'shared/tile-server.ts') expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code, 'workers come from the loaders via their bundled workerUrl').not.toMatch(/new\s+Worker\s*\(|importScripts\s*\(/);
    for (const m of code.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) {
      expect((m[1] ?? '').toLowerCase(), `${m[0]} is not a tiles.example URL`).toMatch(/^(.+\.)?tiles\.example$/);
    }
  });
});
