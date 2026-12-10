// Giro3D examples stay offline, free what they start, and leave page-wide Giro3D state alone
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Empties quoted strings, so a caption such as 'fetch(url)' is not taken for a call. */
const noStrings = (src: string): string => src.replace(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g, "''");

/** The argument text of every `name(...)` call, matched to its closing parenthesis. */
function callArgs(code: string, name: string): { args: string; index: number }[] {
  const out: { args: string; index: number }[] = [];
  for (const m of code.matchAll(new RegExp(`${name}\\(`, 'g'))) {
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < code.length && depth > 0; i++) {
      if (code[i] === '(') depth++;
      else if (code[i] === ')') depth--;
    }
    out.push({ args: code.slice(start, i - 1), index: m.index });
  }
  return out;
}

const pkgDir = join(import.meta.dirname, '../packages/giro3d');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('giro3d');
const mains = examples.filter(([n]) => n.endsWith('/main.ts'));

/** Sources that only read from servers: WMS, WMTS, vector tiles, Potree folders, OpenLayers' tile services. */
const SERVER_SOURCES =
  /\b(WmsSource|WmtsSource|VectorTileSource|PotreeSource|OSM|XYZ|TileWMS|WMTS|BingMaps|StadiaMaps|TileJSON|OGCMapTile|OGCVectorTile|ImageWMS|ImageArcGISRest|TileArcGISRest|GeoTIFF)\s*\(/;

/** Receivers that are Giro3D or three.js event dispatchers, by the names the examples give them. */
const DISPATCHER =
  /\b(instance|map|globe|\w*[Ll]ayer|\w*[Ss]ource|\w*[Cc]ontrols|\w*[Tt]ool|\w*[Ee]ntity|\w*[Cc]loud|\w*[Ss]hape|\w*[Cc]ollection|\w*[Ff]eatures|view|viewshed|exposure)\s*\.\s*$/;

describe('Giro3D examples make no network requests', () => {
  it('finds the examples', () => {
    expect(mains.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(
      /(?<![\w$.])fetch\s*\(|\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker)\b|\bsendBeacon\b/,
    );
    expect(code, 'no remote URLs').not.toMatch(/https?:\/\//i);
    expect(code, 'no protocol-relative URLs').not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code, 'no server-backed sources: terrain, imagery and features are made in code').not.toMatch(
      SERVER_SOURCES,
    );
    expect(code, 'no three.js loaders').not.toMatch(/new\s+\w+Loader\b/);
  });
});

describe('Giro3D examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.tick, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(
      /(?<![.\w])set(Interval|Timeout)\s*\(/,
    );
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const { args, index } of callArgs(code, '\\baddEventListener')) {
      // Giro3D and three.js objects dispatch their own events (EventDispatcher takes no signal);
      // they are freed with the Instance. DOM targets must pass the stage's signal.
      if (DISPATCHER.test(code.slice(Math.max(0, index - 60), index))) continue;
      expect(args, 'DOM listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    expect(code, 'elements go in the stage, which removes them').not.toMatch(
      /document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/,
    );
    expect(code, 'set text with textContent').not.toMatch(/\.(innerHTML|outerHTML)\s*[+]?=|insertAdjacentHTML/);
    expect(code, 'the Instance owns the renderer').not.toMatch(/\bnew\s+(THREE\.)?WebGL(1|2)?Renderer\b/);
    expect(strip(src), 'a canvas of your own is 2d; WebGL belongs to the Instance').not.toMatch(
      /\.getContext\s*\(\s*['"`](webgl|webgl2|experimental-webgl)/,
    );
    const created = (code.match(/\bURL\.createObjectURL\s*\(/g) ?? []).length;
    const revoked = (code.match(/\bURL\.revokeObjectURL\s*\(/g) ?? []).length;
    expect(revoked, 'every blob: url is revoked').toBeGreaterThanOrEqual(created);
    // Instance.dispose() keeps the WebGL context; the stage frees it.
    for (const m of code.matchAll(/\bnew\s+(Instance)\s*\(/g)) {
      const before = code.slice(Math.max(0, m.index - 20), m.index);
      expect(before, 'new Instance(...) goes straight into stage.own(').toMatch(/\bown\(\s*$/);
    }
    // Controls, tools and inspectors hold DOM listeners until disposed. FirstPersonControls listens
    // only on the Instance's canvas and its events, which go with the Instance.
    for (const m of code.matchAll(
      /\bnew\s+(MapControls|OrbitControls|GlobeControls|DrawTool|Viewshed|SunExposure|Inspector)\s*\(/g,
    )) {
      const before = code.slice(Math.max(0, m.index - 20), m.index);
      expect(before, `new ${m[1]}(...) goes straight into stage.own(`).toMatch(/\bown\(\s*$/);
    }
    for (const m of code.matchAll(/\bInspector\.attach\s*\(/g)) {
      const before = code.slice(Math.max(0, m.index - 20), m.index);
      expect(before, 'Inspector.attach(...) goes straight into stage.own(').toMatch(/\bown\(\s*$/);
    }
    if (name.endsWith('/main.ts')) {
      expect(code, 'main.ts builds on the shared stage').toMatch(/\bcreateStage\(/);
      expect(code, 'main.ts returns stage.dispose').toMatch(/return\s+stage\.dispose\b/);
    }
  });
});

describe('Giro3D examples leave page-wide state alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'the CRS registry is shared by every card').not.toMatch(/CoordinateSystem\.clearRegistry\s*\(/);
    expect(code, 'HTTP configuration and the fetcher are page-wide').not.toMatch(/\b(HttpConfiguration|Fetcher)\./);
    expect(code, 'the global cache is shared by every card').not.toMatch(/\bGlobalCache\.(clear|dispose|purge)/);
    expect(code, 'three.js ShaderChunk is shared by every renderer').not.toMatch(/\bShaderChunk\.\w+\s*=/);
  });
});
