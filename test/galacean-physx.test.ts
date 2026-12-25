// Galacean's PhysX runtime loads its wasm from this app: the installed script's CDN URL is rewritten
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { withLocalWasm } from '../packages/galacean/shared/physx-runtime.ts';

const LOCAL = 'https://app.example/assets/physx.release-abc.wasm';
const CDN = '"https://cdn.example/file/A*b/physx.release.wasm"';
/** Every URL in the script but the help page an error message links to. */
const urls = (source: string): string[] =>
  (source.match(/https?:\/\/[^"'`\s)]+/g) ?? []).filter((url) => !url.startsWith('https://emscripten.org/docs/'));

it('the installed runtime names one wasm URL, and after the rewrite only the local one', () => {
  const lib = join(import.meta.dirname, '../node_modules/@galacean/engine-physics-physx/libs/physx.release.js');
  const source = readFileSync(lib, 'utf8');
  expect(urls(source)).toEqual([expect.stringMatching(/\/physx\.release\.wasm$/)]);
  expect(urls(withLocalWasm(source, LOCAL))).toEqual([LOCAL]);
});

describe('a later runtime', () => {
  it('has every CDN reference to the wasm rewritten, in either quote style', () => {
    expect(withLocalWasm(`a=${CDN};b=${CDN.replaceAll('"', "'")}`, LOCAL)).toBe(`a="${LOCAL}";b="${LOCAL}"`);
  });
  it('keeps a $ in the local URL as it is', () => {
    expect(withLocalWasm(`a=${CDN}`, "/a$&b$'.wasm")).toBe(`a="/a$&b$'.wasm"`);
  });
  it('that names no wasm URL is refused', () => {
    expect(() => withLocalWasm('a="physx.release.wasm"', LOCAL)).toThrow('update shared/physx-runtime.ts');
  });
  it('that also fetches a wasm under another name is refused', () => {
    expect(() => withLocalWasm(`a=${CDN};b="https://cdn.example/physx.simd.wasm"`, LOCAL)).toThrow('update shared/physx-runtime.ts');
  });
});
