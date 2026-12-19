// Coffee Catchment: shops, formats, palettes and the copy
import * as d3 from 'd3';

export const SEED = 2024;
export const PEOPLE = 4000;
export const GRID = 40;
export const YOU = 0;

export interface ShopInfo {
  name: string;
  color: string;
}

export const SHOPS: ShopInfo[] = [
  { name: 'You', color: '#f5b544' },
  { name: 'Bean Counter', color: '#4fc9b6' },
  { name: 'Grindstone', color: '#ef7a74' },
  { name: 'Crema Club', color: '#9b8df2' },
  { name: 'Steam & Co', color: '#5aa9ea' },
  { name: 'Roast Lane', color: '#a9d65e' },
];

export const count = d3.format(',');
export const percent = d3.format('.1%');
export const percentShort = d3.format('.0%');
export const dist = d3.format('.2f');

/** Density ramp for the residents, dark to warm, kept low so the shops stay the loudest thing. */
export const density = d3.interpolateRgbBasis(['#1c2029', '#262b3a', '#363651', '#4e405e', '#6a4c62', '#8a5c62']);
/** Ramp for the "score if you stood here" heat map. */
export const heat = d3.interpolateRgbBasis(['#241f2b', '#5b3a3d', '#a8602f', '#f5b544', '#fff0c4']);

export interface Mood {
  round: number;
  start: number;
  now: number;
  bunched: boolean;
}

/** The sentence under the map: what to do before the first round, then what the measure says. */
export function sentence(m: Mood): string {
  if (m.round === 0) {
    return 'Drag your shop: every resident walks to the nearest shop, so each shop owns the cell around it. Press Next round and the rivals each move to their best spot in turn.';
  }
  const widths = `${dist(m.now)} map widths`;
  if (m.bunched) {
    return `The rivals\u2019 average distance from the centre fell from ${dist(m.start)} to ${widths}. That is Hotelling\u2019s law: chasing the biggest catchment pulls every shop toward the middle, where the people are, until they crowd together.`;
  }
  if (m.now < m.start) {
    return `The rivals are drifting inward: their average distance from the centre is ${widths}, down from ${dist(m.start)}, but they have not bunched yet. Another round or two.`;
  }
  return `The rivals sit ${widths} from the centre on average (${dist(m.start)} at the start), so they are not crowding in. Try another round.`;
}
