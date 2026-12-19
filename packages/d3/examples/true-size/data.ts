// Copy, presets and palette for The True Size
import * as d3 from 'd3';
import { apparentScale, orthographicScale, type LonLat } from './move.ts';
import { viewCentre, type Kind } from './projections.ts';

export const HEADLINE = 'A flat map lies about size';
export const STANDFIRST =
  'Pick up a country and drag it. It keeps its true size and shape on the globe, but Mercator stretches every direction by the same factor at a point, and that factor grows toward the poles, so land swells as it climbs and shrinks as it nears the equator.';
export const HINT = 'Drag any country across the map.';

/** Radius of the Tissot circles: each is the same 500 km disc on the globe. */
export const TISSOT_KM = 500;

/** Strong colours for countries that have been moved, handed out in turn. */
export const ACCENTS = ['#ffb347', '#ff6b6b', '#4fd1c5', '#b794f6', '#63b3ed', '#f6e05e'];

export const KIND_LABEL: Record<Kind, string> = { mercator: 'Mercator', equalEarth: 'Equal Earth', orthographic: 'Globe' };

export interface Chip {
  id: string;
  label: string;
  /** A telling place to put its centroid: lon, lat. */
  to: LonLat;
}

export const CHIPS: Chip[] = [
  { id: 'Greenland', label: 'Greenland', to: [20, 3] },
  { id: 'Russia', label: 'Russia', to: [24, 6] },
  { id: 'Canada', label: 'Canada', to: [-62, -12] },
  { id: 'Australia', label: 'Australia', to: [12, 52] },
  { id: 'Brazil', label: 'Brazil', to: [66, 62] },
  { id: 'Finland', label: 'Finland', to: [8, 8] },
];

const areaFormat = d3.format('.3s');
const timesFormat = (x: number): string => (x < 10 ? d3.format('.1f')(x) : d3.format(',.0f')(x));

export interface Readout {
  name: string;
  area: string;
  looks: string;
  /** How much larger (or smaller) than true size it is drawn at this spot, for the card caption. */
  short: string;
}

/** What the panel says about a country of true area `km2` whose centroid is at `at`, on map `kind`. */
export function readout(kind: Kind, name: string, km2: number, at: LonLat): Readout {
  const area = `${areaFormat(km2).replace('G', 'B')} km²`;
  if (kind === 'mercator') {
    const f = apparentScale(at[1]);
    if (f < 1.05) return { name, area, looks: 'On this map it looks its true size: it sits on the equator.', short: `${name} looks its true size here` };
    return { name, area, looks: `On this map it looks ${timesFormat(f)}× its size at the equator.`, short: `${name} looks ${timesFormat(f)}× its size here` };
  }
  if (kind === 'equalEarth') {
    return { name, area, looks: 'Equal Earth keeps areas true: it looks the same size wherever it goes.', short: `${name} keeps its size on Equal Earth` };
  }
  const s = orthographicScale(at, viewCentre('orthographic'));
  if (s <= 0.001) return { name, area, looks: 'It is on the far side of the globe, out of sight.', short: `${name} is round the back` };
  const pct = d3.format('.0%')(s);
  return { name, area, looks: `On the globe it looks ${pct} of its true size: the rim squeezes land.`, short: `${name} looks ${pct} of its size here` };
}
