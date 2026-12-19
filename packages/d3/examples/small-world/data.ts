// Small World: constants, palette and the copy that describes each state
import * as d3 from 'd3';

export const N = 60;
export const K = 4;
export const SEED = 7;
export const P_MIN = 1e-4;
export const P_MAX = 1;
export const SLIDER_MAX = 1000;
export const CARD_P_MAX = 0.3;
export const CARD_PERIOD = 10000;
export const CARD_PAIR: [number, number] = [0, 29];
export const ENSEMBLE_SEEDS = [1, 2, 3, 4, 5, 6];
export const ENSEMBLE_POINTS = 14;
export const TITLE = 'Small World';

export const COLORS = {
  lattice: '#6d86ad',
  shortcut: '#ffb454',
  node: '#c9d5ea',
  chain: '#ffffff',
  separation: '#ffb454',
  clustering: '#5fd0c0',
  grid: 'rgba(255,255,255,0.09)',
};

/** Slider position (0..1000) to rewiring probability on a log scale, and back. */
export const sliderScale = d3.scaleLog().domain([P_MIN, P_MAX]).range([0, SLIDER_MAX]).clamp(true);

export const fmtP = d3.format('.2~g');
export const fmtL = d3.format('.1f');
export const fmtC = d3.format('.2f');

export interface Facts {
  rewired: number;
  L: number;
  L0: number;
  C: number;
  C0: number;
}

const WORDS = ['No shortcuts', 'One shortcut', 'Two shortcuts', 'Three shortcuts', 'Four shortcuts', 'Five shortcuts'];

/** One or two sentences saying what the reader is looking at in this state. */
export function sentence(f: Facts): string {
  const L = fmtL(f.L);
  const L0 = fmtL(f.L0);
  const C = fmtC(f.C);
  const C0 = fmtC(f.C0);
  if (f.rewired === 0) {
    return `Each of ${N} people knows their ${K} nearest neighbours. A message needs ${L0} steps on average to cross the ring, and a person's friends are mostly friends with each other (clustering ${C0}).`;
  }
  const who = WORDS[f.rewired] ?? `${f.rewired} shortcuts`;
  const cut = 1 - f.L / f.L0;
  const keep = f.C / f.C0;
  if (keep >= 0.85 && cut >= 0.15) {
    return `${who} cut the average separation from ${L0} to ${L} while clustering barely moved (${C0} to ${C}).`;
  }
  if (keep >= 0.85) return `${who} so far: separation is ${L}, down from ${L0}. A few more and it falls fast.`;
  if (keep >= 0.5) {
    return `Separation is down to ${L}, but clustering has slipped from ${C0} to ${C}: the neighbourhoods are starting to dissolve.`;
  }
  return `${f.rewired} links moved: separation ${L}, clustering only ${C}. Little of the ring's neighbourhoods is left; this is close to a random network.`;
}

