// Libraries that keep a failed init for the life of the page never get to see a failed download
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const lib = vi.hoisted(() => ({
  init: vi.fn(),
  worker: vi.fn(),
  options: vi.fn(),
  initialize: vi.fn(),
  registerFont: vi.fn(),
}));

vi.mock('@perspective-dev/viewer', () => ({ default: { init: lib.init } }));
vi.mock('@perspective-dev/viewer-datagrid', () => ({}));
vi.mock('@perspective-dev/viewer-charts', () => ({}));
vi.mock('@perspective-dev/viewer/dist/css/themes.css', () => ({}));
vi.mock('@perspective-dev/client', () => ({ default: { worker: lib.worker } }));
vi.mock('vizzu', () => ({ default: { options: lib.options, initialize: lib.initialize } }));
vi.mock('@lottiefiles/dotlottie-web', () => ({ DotLottie: { registerFont: lib.registerFont } }));

const ok = (): Response => new Response(new Uint8Array([0, 97, 115, 109]), { headers: { 'content-type': 'application/wasm' } });
let respond: () => Response;

beforeEach(() => {
  vi.resetModules();
  for (const fn of Object.values(lib)) fn.mockReset().mockResolvedValue(undefined);
  respond = ok;
  vi.stubGlobal('fetch', vi.fn(async () => respond()));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const offline = (): never => {
  throw new TypeError('Failed to fetch');
};
const missing = (): Response => new Response('', { status: 503 });

it.each([['offline', offline], ['HTTP 503', missing]] as const)('perspective boots after its wasm was %s', async (_why, fail) => {
  const { worker } = await import('../packages/perspective/shared/setup.ts');
  lib.worker.mockResolvedValue('client');
  respond = fail;
  await expect(worker()).rejects.toThrow();
  expect(lib.init).not.toHaveBeenCalled();
  respond = ok;
  expect(await worker()).toBe('client');
  expect(await worker()).toBe('client');
  expect(lib.init).toHaveBeenCalledTimes(1);
  const binaries = lib.init.mock.calls[0]![0] as Record<string, unknown>;
  expect(binaries['server']).toBeInstanceOf(ArrayBuffer);
  expect(binaries['viewer']).toBeInstanceOf(ArrayBuffer);
});

it('perspective downloads the migrate binary again after a failed download', async () => {
  const { migrateBinary } = await import('../packages/perspective/shared/setup.ts');
  respond = offline;
  await expect(migrateBinary()).rejects.toThrow('Failed to fetch');
  respond = ok;
  expect((await migrateBinary()).byteLength).toBe(4);
});

it.each([['offline', offline], ['HTTP 503', missing]] as const)('vizzu starts after its wasm was %s', async (_why, fail) => {
  const { vizzuReady } = await import('../packages/vizzu/shared/setup.ts');
  respond = fail;
  await expect(vizzuReady()).rejects.toThrow();
  expect(lib.initialize).not.toHaveBeenCalled();
  respond = ok;
  await vizzuReady();
  await vizzuReady();
  expect(lib.initialize).toHaveBeenCalledTimes(1);
  expect(lib.options.mock.calls[0]![0]).toEqual({ wasmUrl: expect.stringMatching(/^blob:/) });
});

it('dotlottie registers again only the fonts that failed', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const { FONTS, registerFonts } = await import('../packages/dotlottie/shared/fonts.ts');
  const count = Object.keys(FONTS).length;
  lib.registerFont.mockResolvedValue(true).mockResolvedValueOnce(false);
  await registerFonts();
  expect(lib.registerFont).toHaveBeenCalledTimes(count);
  await registerFonts();
  await registerFonts();
  expect(lib.registerFont).toHaveBeenCalledTimes(count + 1);
});

it.each([
  ['phaser', () => import('../packages/phaser/shared/game/fonts.ts')],
  ['pretext', () => import('../packages/pretext/shared/fonts.ts')],
] as const)('%s text falls back to the system face, then loads again', async (_pkg, load) => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const added = new Set<unknown>();
  let up = false;
  let loads = 0;
  vi.stubGlobal('document', { fonts: added });
  vi.stubGlobal('FontFace', class {
    async load(): Promise<unknown> {
      loads++;
      if (!up) throw new Error('network error');
      return this;
    }
  });
  const { loadFonts } = await load();
  await expect(loadFonts()).resolves.toBeUndefined();
  const first = loads;
  up = true;
  await loadFonts();
  await loadFonts();
  expect(loads).toBe(first * 2);
});
