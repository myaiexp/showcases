// Finds what would make plotly.js itself request something: geo topojson, map styles, icons, the cloud button
import { parseSync, Visitor, type ESTree } from 'vite';
import { callArgs, emptyStrings, stripComments } from './source-text.ts';

const GEO_TRACES = new Set(['scattergeo', 'choropleth']);
const MAP_TRACES = new Set(['scattermap', 'choroplethmap', 'densitymap']);
/** Config that points plotly.js at a server; stage.config settles all of it. */
const SERVER_CONFIG = new Set(['showSendToCloud', 'plotlyServerURL', 'topojsonURL']);
/** stage.config as the config itself, as a figure's `config:`, or spread into a larger one. */
const STAGE_CONFIG = /(?:^|,|\bconfig\s*:|\.\.\.)\s*stage\.config\s*(?:[,}]|$)/;
const DARK_STYLE = /^darkMapStyle\s*\(/;

interface Entry {
  key: string;
  /** Source of the value. */
  value: string;
  /** The keys and value sources inside, when the value is an object literal. */
  inner: Map<string, string> | undefined;
}

interface Facts {
  file: string;
  strings: Set<string>;
  entries: Entry[];
  /** Subplot ids the map traces written as object literals draw into. */
  mapSubplots: Set<string>;
  /** Where each `await` starts and ends. */
  awaits: [number, number][];
  code: string;
}

/** `value as const`, `(value)` and `value!` without the wrapping. */
function unwrap(node: ESTree.Node): ESTree.Node {
  let inner = node;
  while (
    inner.type === 'TSAsExpression' ||
    inner.type === 'TSSatisfiesExpression' ||
    inner.type === 'TSNonNullExpression' ||
    inner.type === 'ParenthesizedExpression'
  ) {
    inner = inner.expression;
  }
  return inner;
}

/** A property's name, or '' for a computed one that is not a plain string. */
function keyOf({ key, computed }: ESTree.ObjectProperty): string {
  if (key.type === 'Identifier') return computed ? '' : key.name;
  return key.type === 'Literal' ? String(key.value) : '';
}

function readFacts(file: string, src: string): Facts {
  const code = stripComments(src);
  const facts: Facts = { file, strings: new Set(), entries: [], mapSubplots: new Set(), awaits: [], code };
  const text = (node: ESTree.Node): string => code.slice(node.start, node.end);
  const members = (node: ESTree.ObjectExpression): Map<string, string> =>
    new Map(node.properties.flatMap((p) => (p.type === 'Property' ? [[keyOf(p), text(unwrap(p.value))] as const] : [])));

  new Visitor({
    Literal(node: ESTree.Node) {
      const { value } = node as { value?: unknown };
      if (typeof value === 'string') facts.strings.add(value);
    },
    AwaitExpression({ start, end }: ESTree.AwaitExpression) {
      facts.awaits.push([start, end]);
    },
    ObjectExpression(node: ESTree.ObjectExpression) {
      for (const p of node.properties) {
        if (p.type !== 'Property') continue;
        const value = unwrap(p.value);
        const inner = value.type === 'ObjectExpression' ? members(value) : undefined;
        facts.entries.push({ key: keyOf(p), value: text(value), inner });
      }
      const own = members(node);
      if (MAP_TRACES.has(unquote(own.get('type')))) facts.mapSubplots.add(unquote(own.get('subplot') ?? 'map'));
    },
  }).visit(parseSync('source.ts', code).program);
  return facts;
}

const unquote = (value = ''): string => value.replace(/^(['"`])(.*)\1$/, '$2');

/**
 * What in one example (its files as [name, source]) would send a request plotly.js makes by itself,
 * one line each. The files are read together, because a sibling may hold the traces main.ts draws.
 */
export function plotlyRequests(files: readonly (readonly [string, string])[]): string[] {
  const all = files.map(([file, src]) => readFacts(file, src));
  const strings = new Set(all.flatMap((f) => [...f.strings]));
  const entries = all.flatMap((f) => f.entries);
  return [...geoProblems(all, strings, entries), ...mapProblems(all, strings, entries), ...configProblems(all, entries)];
}

/** Every call that can draw a new figure, in source order. */
function draws(code: string): { args: string; name: string; count: number; index: number }[] {
  return ['newPlot', 'react']
    .flatMap((name) => callArgs(code, name).map((call) => ({ ...call, name })))
    .sort((a, b) => a.index - b.index);
}

/** Geo subplots fetch topojson from cdn.plot.ly unless loadGeoAssets() finished before the draw. */
function geoProblems(all: Facts[], strings: Set<string>, entries: Entry[]): string[] {
  const usesGeo = [...GEO_TRACES].some((type) => strings.has(type)) || entries.some((e) => /^geo\d*$/.test(e.key));
  if (!usesGeo) return [];
  return all.flatMap(({ file, code, awaits }) => {
    const first = draws(code)[0];
    if (!first) return [];
    const loaded = callArgs(code, 'loadGeoAssets').some(({ index }) =>
      awaits.some(([start, end]) => start < index && index < end && end <= first.index),
    );
    return loaded ? [] : [`${file}: await loadGeoAssets() before Plotly.${first.name}, or the geo subplot fetches topojson`];
  });
}

/** Map subplots fetch a hosted style unless given darkMapStyle(), and an icon for a named symbol. */
function mapProblems(all: Facts[], strings: Set<string>, entries: Entry[]): string[] {
  const drawn = new Set(all.flatMap((f) => [...f.mapSubplots]));
  const hasMapTrace = [...MAP_TRACES].some((type) => strings.has(type));
  // Traces whose type is not written in an object literal still draw into some map.
  if (hasMapTrace && drawn.size === 0) drawn.add('map');
  const maps = entries.filter((e) => /^map\d*$/.test(e.key));
  if (drawn.size === 0 && maps.length === 0) return [];

  const problems: string[] = [];
  for (const id of drawn) {
    if (!maps.some((e) => e.key === id)) problems.push(`layout.${id} is not set, so its style is a hosted one`);
  }
  for (const { key, inner } of maps) {
    if (!DARK_STYLE.test(inner?.get('style') ?? '')) problems.push(`${key}: write an object with style: darkMapStyle()`);
  }
  for (const { key, value } of entries) {
    if (/^map\d*\.style$/.test(key) && !DARK_STYLE.test(value)) problems.push(`'${key}' takes darkMapStyle(), not ${value}`);
    if (/^(marker\.)?symbol$/.test(key) && unquote(value) !== 'circle') {
      problems.push(`${key}: ${value} on a map fetches a Maki icon; only 'circle' is drawn without one`);
    }
    if (key === 'type' && unquote(value) === 'symbol') problems.push(`a symbol layer on a map fetches its Maki icon`);
  }
  return problems;
}

/** Without stage.config the mode bar offers "Share chart…", which uploads the figure. */
function configProblems(all: Facts[], entries: Entry[]): string[] {
  const problems = entries
    .filter((e) => SERVER_CONFIG.has(e.key))
    .map((e) => `${e.key} is set by stage.config; leave it alone`);
  for (const { file, code } of all) {
    const calls = draws(emptyStrings(code)).map((c) => ({ ...c, safe: STAGE_CONFIG.test(c.args) }));
    const anySafe = calls.some((c) => c.safe);
    for (const { name, count, safe } of calls) {
      // A redraw with Plotly.react may leave config out: the plot keeps the one it was drawn with.
      const keepsConfig = name === 'react' && count < 4 && anySafe;
      if (!safe && !keepsConfig) problems.push(`${file}: Plotly.${name} needs stage.config, on its own or spread`);
    }
  }
  return problems;
}
