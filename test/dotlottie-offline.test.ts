// dotLottie examples stay offline: bundled data only, bundled WASM, every player owned
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

/**
 * The docs load animations with `src: "https://lottie.host/…"`, and the player fetches its WASM
 * from jsDelivr/unpkg unless `setWasmUrl()` was called. Here every animation comes in as `data`
 * (shared/assets.ts, or JSON written in code), shared/setup.ts points every player class at the
 * bundled WASM, and each player goes through `stage.own()`, which destroys it on unmount even
 * when the WASM was still loading.
 */
const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

describe('dotlottie examples make no network requests', () => {
  const files = exampleSources('dotlottie');

  it('finds the examples', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+WebSocket\b|\bEventSource\b|\bnew\s+Worker\s*\(/);
    // The only web addresses allowed are reserved *.example hosts (RFC 2606), which never
    // resolve: a state machine's OpenUrl action needs some URL for its policy to block.
    for (const m of code.matchAll(/(?:https?:)?\/\/([a-z0-9.-]+\.[a-z]+)/gi)) {
      expect(m[1], `URL ${m[0]}`).toMatch(/\.example$/i);
    }
    // `src` makes the player fetch; animations arrive as `data`.
    expect(code, 'a player config with src').not.toMatch(/\bsrc\s*:/);
    // WASM and worker URLs are set once, in shared/setup.ts and shared/webgl.ts.
    expect(code).not.toMatch(/\b(?:setWasmUrl|setWorkerUrl)\s*\(/);
    // A state machine's OpenUrl action opens a window; a machine that has one needs a policy.
    if (/OpenUrl/.test(code)) expect(code, 'OpenUrl without stateMachineConfig').toMatch(/openUrlPolicy/);
  });
});

describe('dotlottie examples own their players', () => {
  const files = exampleSources('dotlottie');

  it.each(files)('%s', (_name, src) => {
    const code = strip(src);
    for (const m of code.matchAll(/new\s+(DotLottie\w*)\s*\(/g)) {
      const before = code.slice(Math.max(0, m.index - 40), m.index);
      expect(before, `${m[1]} not passed straight to own()`).toMatch(/\bown\(\s*$/);
    }
  });

  it.each(files.filter(([name]) => name.endsWith('/main.ts')))('%s mounts through createStage', (_name, src) => {
    expect(src).toMatch(/\bcreateStage\(/);
    expect(src).toMatch(/return stage\.dispose/);
  });
});
