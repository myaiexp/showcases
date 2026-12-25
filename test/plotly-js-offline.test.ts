// @vitest-environment happy-dom
// plotly.js examples stay offline: bundled topojson, blank map styles, no hosted icons, no cloud button
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadGeoAssets } from '../packages/plotly-js/shared/geo.ts';
import { createStage } from '../packages/plotly-js/shared/stage.ts';
import { darkMapStyle } from '../packages/plotly-js/shared/tiles.ts';
import { exampleSources, packageSources } from './example-sources.ts';
import { plotlyRequests } from './plotly-js-network.ts';
import { callArgs, stripComments } from './source-text.ts';

// The stage only needs purge() here, and the real bundle wants a canvas.
vi.mock('plotly.js', () => ({ default: { purge: () => {} } }));

/**
 * plotly.js requests these by itself, so no URL in an example gives them away to the integrity
 * test: topojson for a geo subplot (cdn.plot.ly), the default style, tiles and glyphs of a map
 * subplot, and a Maki icon for a map marker's symbol (jsDelivr). The mode bar's "Share chart…"
 * button uploads the figure.
 */
const examples = new Map<string, [string, string][]>();
for (const [name, src] of exampleSources('plotly-js')) {
  const slug = name.split('/')[0]!;
  examples.set(slug, [...(examples.get(slug) ?? []), [name, src]]);
}

describe('plotly.js examples make no requests of their own', () => {
  it('finds the examples, the geo ones and the map ones', () => {
    const using = (re: RegExp): number => [...examples.values()].filter((files) => files.some(([, src]) => re.test(src))).length;
    expect(examples.size).toBeGreaterThan(500);
    expect(using(/'(scattergeo|choropleth)'/)).toBeGreaterThan(20);
    expect(using(/'(scattermap|choroplethmap|densitymap)'/)).toBeGreaterThan(20);
  });

  it.each([...examples])('%s', (_slug, files) => {
    expect(plotlyRequests(files)).toEqual([]);
  });

  it('shared/ draws nothing, so the examples hold every draw call', () => {
    const drawing = packageSources('plotly-js').filter(([path, src]) => {
      if (!path.startsWith('shared/') || !path.endsWith('.ts')) return false;
      const code = stripComments(src);
      return ['newPlot', 'react'].some((name) => callArgs(code, name).length > 0);
    });
    expect(drawing.map(([path]) => path)).toEqual([]);
  });
});

describe('the check itself', () => {
  const check = (src: string, sibling?: string): string[] =>
    plotlyRequests([['main.ts', src], ...(sibling === undefined ? [] : [['traces.ts', sibling] as const])]);
  const plot = (trace: string, layout = '{}', config = 'stage.config'): string =>
    `await Plotly.newPlot(stage.div, [${trace}], ${layout}, ${config});`;
  const GEO = `{ type: 'scattergeo' }`;
  const MAP = `{ type: 'scattermap' as const }`;
  const STYLED = '{ map: { style: darkMapStyle() } }';

  it.each([
    ['a plain chart', plot(`{ type: 'bar', marker: { symbol: 'square' } }`)],
    ['geo assets awaited first', `await loadGeoAssets(); ${plot(GEO)}`],
    ['geo assets awaited with the data', `const [, r] = await Promise.all([loadGeoAssets(), rows()]); ${plot(GEO)}`],
    ['a map with the blank style', plot(MAP, STYLED)],
    ['a second map subplot', plot(`{ type: 'scattermap', subplot: 'map2' }`, `{ map2: { style: darkMapStyle('#000') } }`)],
    ['config spread into a larger one', plot('{}', '{}', '{ ...stage.config, responsive: true }')],
    ['a figure object', 'await Plotly.newPlot(stage.div, { data, layout, config: stage.config, frames } as never);'],
    ['a redraw that keeps the config', `${plot('{}')} void Plotly.react(stage.div, data, layout);`],
  ])('accepts %s', (_what, src) => {
    expect(check(src)).toEqual([]);
  });

  it.each([
    ['a geo trace without the assets', plot(GEO), /loadGeoAssets/],
    ['a geo layout without the assets', plot('{}', `{ geo2: { scope: 'usa' } }`), /loadGeoAssets/],
    ['geo assets that are not awaited', `void loadGeoAssets(); ${plot(GEO)}`, /loadGeoAssets/],
    ['geo assets loaded after the draw', `${plot(GEO)} await loadGeoAssets();`, /loadGeoAssets/],
    ['geo assets only in a comment', `// await loadGeoAssets()\n${plot(GEO)}`, /loadGeoAssets/],
    ['a geo choropleth drawn by react', 'await Plotly.react(stage.div, [{ type: "choropleth" }], {}, stage.config);', /loadGeoAssets/],
    ['a map trace without layout.map', plot(MAP), /layout\.map is not set/],
    ['a map without a style', plot(MAP, '{ map: { zoom: 2 } }'), /darkMapStyle/],
    ['a named map style', plot(MAP, `{ map: { style: 'dark' } }`), /darkMapStyle/],
    ['a map layout built elsewhere', plot(MAP, '{ map }'), /darkMapStyle/],
    ['a second map left unstyled', plot(`${MAP}, { type: 'densitymap', subplot: 'map2' }`, STYLED), /layout\.map2 is not set/],
    ['a relayout to a named style', `${plot(MAP, STYLED)} relayout(stage.div, { 'map.style': 'light' });`, /'map\.style'/],
    ['a map marker symbol', plot(`{ type: 'scattermap', marker: { symbol: 'bus' } }`, STYLED), /Maki/],
    ['a map symbol layer', plot(MAP, `{ map: { style: darkMapStyle(), layers: [{ type: 'symbol' }] } }`), /Maki/],
    ['no config', 'await Plotly.newPlot(stage.div, data, layout);', /stage\.config/],
    ['a config of its own', plot('{}', '{}', '{ displaylogo: false }'), /stage\.config/],
    ['the cloud button turned back on', plot('{}', '{}', '{ ...stage.config, showSendToCloud: true }'), /showSendToCloud/],
    ['a first draw by react without config', 'await Plotly.react(stage.div, data, layout);', /stage\.config/],
  ])('rejects %s', (_what, src, problem) => {
    expect(check(src).join('\n')).toMatch(problem);
  });

  it('reads the traces a sibling file holds', () => {
    expect(check(plot('...traces'), `export const traces = [${GEO}];`).join('\n')).toMatch(/loadGeoAssets/);
  });
});

describe('the shared helpers keep plotly.js offline', () => {
  afterEach(() => void document.body.replaceChildren());

  it.each([true, false])('stage.config turns the cloud button off (preview: %s)', (preview) => {
    const el = document.createElement('div');
    document.body.append(el);
    const stage = createStage(el, { preview, signal: new AbortController().signal } as Parameters<typeof createStage>[1]);
    expect(stage.config.showSendToCloud).toBe(false);
    stage.dispose();
  });

  it('darkMapStyle has nothing to load', () => {
    const style = darkMapStyle();
    expect(style['sources']).toEqual({});
    expect(style).not.toHaveProperty('sprite');
    expect(style).not.toHaveProperty('glyphs');
  });

  it('loadGeoAssets puts every scope and resolution where plotly.js looks', async () => {
    await loadGeoAssets();
    const scopes = ['world', 'usa', 'europe', 'asia', 'africa', 'north-america', 'south-america', 'oceania', 'antarctica'];
    const wanted = scopes.flatMap((scope) => [`${scope}_110m`, `${scope}_50m`]);
    expect(Object.keys(window.PlotlyGeoAssets!.topojson)).toEqual(expect.arrayContaining(wanted));
  });
});
