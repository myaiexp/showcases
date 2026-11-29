// dotLottie's bundled animations load and draw in the real WASM player, run headless in Node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { DotLottie } from '@lottiefiles/dotlottie-web';
import { beforeAll, describe, expect, it } from 'vitest';
import { zipDotLottie } from '../packages/dotlottie/shared/zip.ts';

/**
 * Every file in packages/dotlottie/shared/assets is played by the same player the gallery uses:
 * a RenderSurface (`{ width, height }`) instead of a canvas makes it render into `buffer`, and
 * the WASM comes from node_modules as a data: URL (Node's fetch reads those). Each animation
 * must load and paint pixels; each unpacked .lottie must zip back into an archive whose
 * manifest's animations, themes and state machines all load.
 */
const assets = join(import.meta.dirname, '../packages/dotlottie/shared/assets');
const wasm = join(import.meta.dirname, '../node_modules/@lottiefiles/dotlottie-web/dist/dotlottie-player.wasm');

beforeAll(() => {
  DotLottie.setWasmUrl(`data:application/wasm;base64,${readFileSync(wasm).toString('base64')}`);
});

function play(data: string | ArrayBuffer): Promise<DotLottie> {
  return new Promise((resolve, reject) => {
    const player = new DotLottie({ canvas: { width: 64, height: 64 }, data });
    const timer = setTimeout(() => reject(new Error('no load event in 10 s')), 10_000);
    player.addEventListener('load', () => {
      clearTimeout(timer);
      resolve(player);
    });
    player.addEventListener('loadError', ({ error }) => {
      clearTimeout(timer);
      reject(error);
    });
  });
}

/** Opaque pixels at the busiest of a few frames. */
function painted(player: DotLottie): number {
  let best = 0;
  for (const at of [0.1, 0.35, 0.6, 0.85]) {
    player.setFrame(Math.floor((player.totalFrames - 1) * at));
    const buffer = player.buffer ?? new Uint8Array();
    let n = 0;
    for (let i = 3; i < buffer.length; i += 4) if (buffer[i]) n++;
    best = Math.max(best, n);
  }
  return best;
}

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? filesUnder(join(dir, f)) : [join(dir, f)]));
}

const jsonAssets = readdirSync(assets).filter((f) => f.endsWith('.json'));
const lottieAssets = readdirSync(join(assets, 'lottie'));

describe('dotlottie JSON assets', () => {
  it.each(jsonAssets)('%s loads and paints', async (file) => {
    const player = await play(readFileSync(join(assets, file), 'utf8'));
    expect(player.totalFrames).toBeGreaterThan(0);
    expect(painted(player)).toBeGreaterThan(0);
    player.destroy();
  });
});

describe('dotlottie .lottie assets', () => {
  it.each(lottieAssets)('%s zips back into a working archive', async (name) => {
    const dir = join(assets, 'lottie', name);
    const files = Object.fromEntries(filesUnder(dir).map((f) => [relative(dir, f), readFileSync(f, 'utf8')]));
    const player = await play(zipDotLottie(files));
    const manifest = player.manifest;
    expect(manifest?.animations.length).toBeGreaterThan(0);
    expect(painted(player)).toBeGreaterThan(0);
    for (const theme of manifest?.themes ?? []) expect(player.setTheme(theme.id), `theme ${theme.id}`).toBe(true);
    // dotLottie 1.0 files list their machines under `states` in an older schema; 2.0 ones load.
    for (const machine of manifest?.stateMachines ?? []) {
      expect(player.stateMachineLoad(machine.id), `state machine ${machine.id}`).toBe(true);
    }
    player.destroy();
  });
});
