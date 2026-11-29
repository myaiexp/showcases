// Mosaic vgplot examples stay offline and on their own coordinator: no URLs, no extensions
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

/**
 * The docs load data from their site (`data/athletes.parquet`), DuckDB extensions from
 * extensions.duckdb.org, and spatial files through ST_Read. Here every data path must name a file
 * the gallery bundles (packages/mosaic-vgplot/docs/repo/data), and nothing may load an extension
 * or a URL. Every call also has to go through the stage's API context: a fresh connector or
 * coordinator would start a second DuckDB, which Mosaic downloads from jsDelivr.
 */
const dataDir = join(import.meta.dirname, '../packages/mosaic-vgplot/docs/repo/data');
const bundled = new Set(readdirSync(dataDir));
const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

describe('mosaic-vgplot examples make no network requests', () => {
  const files = exampleSources('mosaic-vgplot');

  it('finds the examples', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+WebSocket\b|\bEventSource\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // Extensions and spatial files download from the network; the coordinator's guard refuses them.
    expect(code).not.toMatch(/\b(?:loadExtension|loadSpatial|loadJSON)\s*\(/);
    expect(code).not.toMatch(/\b(?:INSTALL|LOAD)\s+[a-z_]+/);
    // A data path is a bundled file under data/, nothing else.
    for (const m of code.matchAll(/['"`]data\/([^'"`]+)['"`]/g)) {
      expect(bundled.has(m[1]!), `data/${m[1]} is not a bundled file`).toBe(true);
    }
  });
});

describe('mosaic-vgplot examples stay on the stage coordinator', () => {
  const files = exampleSources('mosaic-vgplot');

  it.each(files)('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/\b(?:wasmConnector|restConnector|socketConnector)\s*\(/);
    expect(code).not.toMatch(/\bnew\s+(?:vg\.)?(?:Coordinator|DuckDBWASMConnector|RestConnector)\b/);
    // Destructuring vg drops the API context, so calls reach the global coordinator.
    expect(code).not.toMatch(/\}\s*=\s*(?:stage\.)?vg\b(?!\.)/);
    // vgplot's own exports run on the global coordinator (everything is on `vg` instead). From
    // mosaic-core, classes such as MosaicClient are fine; the global coordinator and connectors not.
    expect(code).not.toMatch(/^import\s+(?!type\b)[^;]*from\s+['"]@uwdata\/vgplot['"]/m);
    for (const m of code.matchAll(/^import\s+(?!type\b)\{([^}]*)\}\s*from\s+['"]@uwdata\/mosaic-core['"]/gm)) {
      expect(m[1], 'global coordinator or connector imported').not.toMatch(/\b(?:coordinator|Coordinator|\w*[Cc]onnector)\b/);
    }
    expect(code, 'dynamic import of a Mosaic module').not.toMatch(/\bimport\(\s*['"]@uwdata\//);
  });

  it.each(files.filter(([name]) => name.endsWith('/main.ts')))('%s mounts through createStage', (_name, src) => {
    expect(src).toMatch(/\bcreateStage\(/);
    expect(src).toMatch(/return stage\.dispose/);
  });
});
