// Tests the kept-promise scan on small sources: what stays failed until reload, and what does not
import { describe, expect, it } from 'vitest';
import { keptPromises } from './kept-promises.ts';

const lines = (src: string, file = 'shared/setup.ts'): number[] => keptPromises(file, src);

describe('a promise kept in a variable of the module', () => {
  it.each([
    ['a typed constant started by any call', 'export const ready: Promise<void> = lib.preload();'],
    ['a typed constant without export', 'const ready: Promise<void> = lib.preload();'],
    ['a variable filled later', 'let engine: Promise<Engine> | null = null;'],
    ['a variable filled later, undefined first', 'let engine: Promise<Engine> | undefined;'],
    ['a variable with no first value', 'export let engine: Promise<Engine>;'],
    ['a PromiseLike', 'let engine: PromiseLike<Engine> | null = null;'],
    ['a type over several lines', 'let engine:\n  | Promise<Engine>\n  | null = null;'],
    ['import()', "const lib = import('lib');"],
    ['import() and what follows it', "export const lib = import('lib').then((m) => m.default);"],
    ['a handled import()', "const lib = import('lib').catch(() => null);"],
    ['a cast import()', "const lib = import('lib') as unknown;"],
    ['Promise.all', 'const fonts = Promise.all([a(), b()]);'],
    ['Promise.allSettled', 'const fonts = Promise.allSettled([a(), b()]);'],
    ['new Promise', 'const ready = new Promise<void>((done) => start(done));'],
    ['an async function run on the spot', 'const ready = (async () => { await lib.init(); })();'],
    ['a load behind an operator', "const lib = globalThis.lib ?? import('lib');"],
    ['the second of two variables', "const a = 1, lib = import('lib');"],
  ])('%s', (_name, src) => expect(lines(src)).toEqual([1]));

  it.each([
    ['a map typed by its constructor', 'const cache = new Map<string, Promise<Image>>();'],
    ['a map typed by its variable', 'const cache: Map<string, Promise<Image>> = new Map();'],
    ['a weak map', 'const cache = new WeakMap<object, Promise<Image>>();'],
    ['a record', 'const cache: Partial<Record<Name, Promise<Image>>> = {};'],
    ['a cast record', 'const cache = {} as Record<string, Promise<Image>>;'],
    ['a list', 'const loads: Promise<void>[] = [];'],
    ['a field of an object', 'const state: { engine: Promise<Engine> | null } = { engine: null };'],
  ])('in %s', (_name, src) => expect(lines(src)).toEqual([1]));

  it('reports every one, by line', () => {
    expect(lines("// setup\nconst a = import('a');\nconst b = 1;\nexport const c: Promise<void> = lib.c();")).toEqual([2, 4]);
  });
});

describe('an untyped call the same file waits for', () => {
  it.each([
    ['awaited', 'const ready = lib.init();\nexport const mount = async () => { await ready; };'],
    ['awaited for its value', 'const lib = load();\nconst mount = async () => (await lib).start();'],
    ['chained with catch()', 'const ready = lib.init();\nready.catch(report);'],
  ])('%s', (_name, src) => expect(lines(src)).toEqual([1]));
});

describe('a promise a function keeps for its later calls', () => {
  it.each([
    ['null first', 'const lazy = (make: Make) => {\n  let kept: Promise<T> | null = null;\n  return () => (kept ??= make());\n};'],
    ['undefined first', 'function lazy(make: Make) {\n  let kept: Promise<T> | undefined;\n  return () => { if (a) { b(); } return (kept ??= make()); };\n}'],
  ])('%s', (_name, src) => expect(lines(src)).toEqual([2]));
});

describe('leaves alone', () => {
  it.each([
    ['a queue, which starts out settled', 'let queue: Promise<void> = Promise.resolve();'],
    ['a queue of anything', 'let tail: Promise<unknown> = Promise.resolve();'],
    ['a function that returns a promise', 'export const load = (): Promise<void> => loadFaces(FONTS);'],
    ['an async function', 'export const csv = async (file: string): Promise<Row[]> => parse(await text(file));'],
    ['a function that makes one', 'const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));'],
    ['a function type', 'let load: (() => Promise<void>) | null = null;'],
    ['a table of loaders', "const LIBS: Record<string, () => string | Promise<string>> = { a: () => import('a') };"],
    ['a map of loaders', 'const loaders = new Map<string, () => Promise<Image>>();'],
    ['a method in a type', 'const api: { load(): Promise<void> } = make();'],
    ['a cast to a function type', 'const go = lib.go as (id: string) => Promise<unknown>;'],
    ['once() and what it is given', "export const engine = once(async (): Promise<Engine> => (await import('lib')).start());"],
    ['a promise awaited as the module loads', "const lib = await import('lib');"],
    ['a value next to an awaited call', 'const lib = make();\nconst mount = async () => { await lib.start(); };'],
    ['a schema with a catch()', "const name = z.string().catch('guest');"],
    ['a promise of one mount', 'function mount() {\n  let pending: Promise<void> | undefined;\n  pending = go();\n  const all = Promise.all([a, b]);\n}'],
    ['a comment and a string', "// const lib = import('lib');\nconst code = `\nconst lib = import('lib');\nlet p: Promise<void>;`;"],
    ['a type', 'type Load = Promise<void>;\ninterface Api { ready: Promise<void> }'],
  ])('%s', (_name, src) => expect(lines(src)).toEqual([]));

  it('a stylesheet', () => expect(lines('a { color: red }', 'shared/stage.css')).toEqual([]));
});

it('throws on a source it cannot parse instead of passing it', () => {
  expect(() => lines("const a = import('a'")).toThrow(/shared\/setup\.ts/);
});
