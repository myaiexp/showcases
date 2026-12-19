// Patch Bay's rack: the nine modules, their jacks and knobs, as Tone-free data and helpers
export type ModuleId = 'vco1' | 'vco2' | 'noise' | 'lfo' | 'env' | 'vcf' | 'vca' | 'delay' | 'out';
export type Unit = 'hz' | 's' | 'cents' | 'st' | 'q' | 'x' | 'db' | 'pct';

export interface RangeCtl {
  kind: 'range';
  id: string;
  label: string;
  min: number;
  max: number;
  init: number;
  step: number;
  unit: Unit;
  /** The slider runs over an exponential scale (cutoff, rates, times). */
  log?: boolean;
}
export interface PickCtl {
  kind: 'pick';
  id: string;
  label: string;
  options: readonly string[];
  init: string;
}
export type Ctl = RangeCtl | PickCtl;

export interface InputDef {
  id: string;
  label: string;
  /** A control input: scaled by the amount knob of the same id before it reaches a Param. */
  cv: boolean;
}

export interface ModuleDef {
  id: ModuleId;
  title: string;
  color: string;
  hasOut: boolean;
  /** Slow signals (LFO, envelope) draw as a rolling trace instead of a waveform. */
  slow: boolean;
  inputs: readonly InputDef[];
  controls: readonly Ctl[];
}

const WAVES = ['sawtooth', 'square', 'triangle', 'sine'] as const;
const range = (id: string, label: string, min: number, max: number, init: number, unit: Unit, step: number, log = false): RangeCtl => ({
  kind: 'range', id, label, min, max, init, unit, step, log,
});
const pick = (id: string, label: string, options: readonly string[]): PickCtl => ({ kind: 'pick', id, label, options, init: options[0]! });
const audio: InputDef = { id: 'in', label: 'in', cv: false };

const vco = (id: 'vco1' | 'vco2', n: number, color: string): ModuleDef => ({
  id, title: `VCO ${n}`, color, hasOut: true, slow: false,
  inputs: [{ id: 'pitch', label: 'mod', cv: true }],
  controls: [pick('wave', 'wave', WAVES), range('coarse', 'semi', -24, 24, 0, 'st', 1), range('pitch', 'pitch cv', -1200, 1200, 300, 'cents', 10)],
});

export const MODULES: readonly ModuleDef[] = [
  vco('vco1', 1, '#f2a93b'),
  vco('vco2', 2, '#ec7a3c'),
  { id: 'noise', title: 'NOISE', color: '#c9c3b2', hasOut: true, slow: false, inputs: [], controls: [pick('color', 'tint', ['white', 'pink', 'brown'])] },
  { id: 'lfo', title: 'LFO', color: '#4fd1d9', hasOut: true, slow: true, inputs: [],
    controls: [pick('shape', 'shape', ['sine', 'triangle', 'square', 'sawtooth']), range('rate', 'rate', 0.1, 20, 3, 'hz', 0.01, true)] },
  { id: 'env', title: 'ENV', color: '#7be0a4', hasOut: true, slow: true, inputs: [],
    controls: [
      range('attack', 'attack', 0.002, 2, 0.01, 's', 0.001, true),
      range('decay', 'decay', 0.01, 2, 0.3, 's', 0.001, true),
      range('sustain', 'sustain', 0, 1, 0.6, 'pct', 0.01),
      range('release', 'release', 0.02, 3, 0.3, 's', 0.001, true),
    ] },
  { id: 'vcf', title: 'VCF', color: '#a78bfa', hasOut: true, slow: false,
    inputs: [audio, { id: 'cut', label: 'cut', cv: true }],
    controls: [pick('type', 'type', ['lowpass', 'highpass', 'bandpass']), range('freq', 'cutoff', 60, 8000, 1200, 'hz', 1, true), range('res', 'res', 0.5, 14, 2, 'q', 0.1), range('cut', 'cutoff cv', -5000, 5000, 1500, 'hz', 50)] },
  { id: 'vca', title: 'VCA', color: '#f472b6', hasOut: true, slow: false,
    inputs: [audio, { id: 'cv', label: 'gain', cv: true }],
    controls: [range('cv', 'gain cv', -1, 1, 1, 'x', 0.01)] },
  { id: 'delay', title: 'DELAY', color: '#6aa8ff', hasOut: true, slow: false, inputs: [audio],
    controls: [range('time', 'time', 0.04, 0.7, 0.25, 's', 0.005), range('feedback', 'feedback', 0, 0.75, 0.4, 'pct', 0.01), range('mix', 'mix', 0, 1, 0.4, 'pct', 0.01)] },
  { id: 'out', title: 'OUT', color: '#f5f0e0', hasOut: false, slow: false, inputs: [audio], controls: [range('level', 'level', -30, 0, -6, 'db', 0.5)] },
];

export const MODULE_IDS = MODULES.map((m) => m.id);
export const moduleDef = (id: ModuleId): ModuleDef => MODULES.find((m) => m.id === id)!;

/** Slider position 0..1 to a control's value, honouring log scales and the step. */
export function toValue(c: RangeCtl, p: number): number {
  const q = Math.min(1, Math.max(0, p));
  const raw = c.log ? c.min * (c.max / c.min) ** q : c.min + (c.max - c.min) * q;
  const snapped = Math.round(raw / c.step) * c.step;
  return Math.min(c.max, Math.max(c.min, +snapped.toFixed(6)));
}

/** A control's value to its slider position 0..1. */
export function toPos(c: RangeCtl, v: number): number {
  const x = Math.min(c.max, Math.max(c.min, v));
  return c.log ? Math.log(x / c.min) / Math.log(c.max / c.min) : (x - c.min) / (c.max - c.min);
}

/** Short forms for option values, so a pick button never truncates in a narrow module. */
const SHORT: Readonly<Record<string, string>> = {
  sawtooth: 'saw', square: 'sqr', triangle: 'tri', lowpass: 'LP', highpass: 'HP', bandpass: 'BP',
};

const SI = (n: number): string => (Math.abs(n) >= 1000 ? `${(n / 1000).toFixed(Math.abs(n) >= 10000 ? 0 : 1)}k` : `${Math.round(n)}`);

/** The readout next to a knob. */
export function fmtValue(c: Ctl, v: number | string): string {
  if (c.kind === 'pick') return SHORT[String(v)] ?? String(v);
  const n = Number(v);
  switch (c.unit) {
    case 'hz': return n < 10 ? `${n.toFixed(2)}Hz` : `${SI(n)}Hz`;
    case 's': return n < 1 ? `${Math.round(n * 1000)} ms` : `${n.toFixed(2)} s`;
    case 'cents': return `${n > 0 ? '+' : ''}${Math.round(n)}c`;
    case 'st': return `${n > 0 ? '+' : ''}${Math.round(n)} st`;
    case 'q': return n.toFixed(1);
    case 'x': return `${n > 0 ? '+' : ''}${n.toFixed(2)}`;
    case 'db': return `${n.toFixed(1)} dB`;
    case 'pct': return `${Math.round(n * 100)}%`;
  }
}

/** Every knob's start value, keyed 'module.control'. */
export function defaultKnobs(): Record<string, number | string> {
  const k: Record<string, number | string> = {};
  for (const m of MODULES) for (const c of m.controls) k[`${m.id}.${c.id}`] = c.init;
  return k;
}
