// CesiumJS examples stay offline: no ion, no remote URLs, local base layers
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

/**
 * Cesium's defaults reach the network: CesiumWidget and Viewer put Bing imagery from Cesium ion
 * under the globe unless given `baseLayer`, Viewer's base layer picker and geocoder call ion, and
 * the `create*`/`from*` helpers for world terrain, OSM buildings and Google tiles stream from
 * ion or Google (Documentation/OfflineGuide). Here imagery is Natural Earth II from the package
 * (shared/setup.ts `naturalEarth()`) or painted in code, terrain is computed, and models are
 * data: URLs (shared/models.ts). Same-origin assets go through `buildModuleUrl`, never a literal
 * path. XML namespace URIs (KML, SVG) name a namespace and fetch nothing, so they are allowed.
 */
function sharedSources(): [string, string][] {
  const dir = join(import.meta.dirname, '../packages/cesium/shared');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.ts'))
    .map((f) => [`shared/${f}`, readFileSync(join(dir, f), 'utf8')]);
}

function strip(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(
      /https?:\/\/(?:www\.w3\.org\/(?:2000\/svg|1999\/xhtml|1999\/xlink|2005\/Atom)|www\.opengis\.net\/kml\/2\.2|www\.google\.com\/kml\/ext\/2\.2)/g,
      '',
    );
}

/** The argument text of every `new <name>(…)` call, up to its closing parenthesis. */
export function constructorArgs(code: string, name: string): string[] {
  const out: string[] = [];
  const re = new RegExp(`new\\s+${name}\\s*\\(`, 'g');
  for (const m of code.matchAll(re)) {
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < code.length && depth > 0; i++) {
      if (code[i] === '(') depth++;
      else if (code[i] === ')') depth--;
    }
    out.push(code.slice(start, i - 1));
  }
  return out;
}

const ION =
  /\bIon\w*|\b(?:from|create)World\w*|createOsmBuildings|createGooglePhotorealistic|\bBingMaps|OpenStreetMapImagery|ArcGis\w*Provider|Mapbox\w*Provider|GoogleEarthEnterprise|Google2DImagery|fromIonAssetId|\bGoogleMaps\b/;

describe('cesium examples make no network requests', () => {
  const files = [...exampleSources('cesium'), ...sharedSources()];

  it('finds the examples', () => {
    expect(files.length).toBeGreaterThan(1);
  });

  it('reads constructor arguments across nested calls', () => {
    expect(constructorArgs('new Viewer(c, { a: f(1), b: 2 }); x()', 'Viewer')).toEqual(['c, { a: f(1), b: 2 }']);
  });

  it.each(files)('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+WebSocket\b|\bEventSource\b|\bsendBeacon\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(ION);
    // URLs handed to Cesium are data: URLs made in the page, or buildModuleUrl(...) for its own assets.
    // `sources` (sky box faces) are URLs; a Fabric `source` is GLSL, so the singular is not checked.
    expect(code).not.toMatch(/\b(?:url|uri|image|sources|href)\s*:\s*['"`](?!data:|#)/);
    expect(code).not.toMatch(/\b(?:fromUrl|fromGltfAsync|load|fromUrlAsync|fetch\w*)\(\s*['"`](?!data:)/);
    for (const args of [...constructorArgs(code, 'CesiumWidget'), ...constructorArgs(code, 'Viewer')]) {
      expect(args, 'every widget sets baseLayer (the default is ion imagery)').toMatch(/\bbaseLayer\s*:/);
    }
    for (const args of constructorArgs(code, 'Viewer')) {
      expect(args, "Viewer's picker and geocoder default to ion").toMatch(/\bbaseLayerPicker\s*:\s*false/);
      expect(args).toMatch(/\bgeocoder\s*:\s*false/);
    }
  });
});
