import { describe, expect, it } from 'vitest';
import { cableAt, cablePoints, deepest, distanceToCable } from '../packages/tone-js/examples/patch-bay/cables.ts';
import { PRESETS, patchOfPreset } from '../packages/tone-js/examples/patch-bay/data.ts';
import { Fingers, KEYS, keyAt, keySpan } from '../packages/tone-js/examples/patch-bay/keys.ts';
import { MODULES, fmtValue, toPos, toValue, defaultKnobs, type RangeCtl } from '../packages/tone-js/examples/patch-bay/modules.ts';
import { canConnect, cvLoad, JACKS, orient, patchOf, resolve, SOFT_CEIL, softClip, withCable } from '../packages/tone-js/examples/patch-bay/patch.ts';

describe('patch bay connections', () => {
  it('connects an output to an input only', () => {
    expect(canConnect([], 'vco1.out', 'vcf.in')).toEqual({ ok: true });
    expect(canConnect([], 'vcf.in', 'vco1.out')).toEqual({ ok: false, reason: 'direction' });
    expect(canConnect([], 'vco1.out', 'lfo.out')).toEqual({ ok: false, reason: 'direction' });
    expect(canConnect([], 'out.out', 'vcf.in')).toEqual({ ok: false, reason: 'unknown' });
    expect(orient('vcf.in', 'vco1.out')).toEqual({ from: 'vco1.out', to: 'vcf.in' });
    expect(orient('vcf.in', 'vca.in')).toBeNull();
  });

  it('refuses the same cable twice but lets an output fan out and inputs sum', () => {
    const p = patchOf([['vco1.out', 'vcf.in']]);
    expect(canConnect(p, 'vco1.out', 'vcf.in')).toEqual({ ok: false, reason: 'duplicate' });
    expect(canConnect(p, 'vco1.out', 'vca.in').ok).toBe(true);
    expect(canConnect(p, 'vco2.out', 'vcf.in').ok).toBe(true);
  });

  it('refuses a delay-free loop, however long, and allows a loop through the delay', () => {
    expect(canConnect([], 'vcf.out', 'vcf.in')).toEqual({ ok: false, reason: 'loop' });
    const chain = patchOf([['vco1.out', 'vcf.in'], ['vcf.out', 'vca.in']]);
    expect(canConnect(chain, 'vca.out', 'vcf.in')).toEqual({ ok: false, reason: 'loop' });
    expect(canConnect(chain, 'vca.out', 'vcf.cut')).toEqual({ ok: false, reason: 'loop' });
    const viaDelay = patchOf([['vcf.out', 'delay.in'], ['delay.out', 'vca.in']]);
    expect(canConnect(viaDelay, 'vca.out', 'vcf.in').ok).toBe(true); // vcf -> delay -> vca -> vcf passes the delay
    expect(canConnect([], 'delay.out', 'delay.in').ok).toBe(true);
    const loop = patchOf([['vcf.out', 'delay.in'], ['delay.out', 'vcf.in']]);
    expect(loop).toHaveLength(2);
  });

  it('still refuses a delay-free loop in a patch that also has a delay', () => {
    const p = patchOf([['vco1.out', 'vcf.in'], ['vcf.out', 'delay.in'], ['delay.out', 'vca.in']]);
    expect(canConnect(withCable(p, { from: 'vca.out', to: 'vcf.in' }), 'vcf.out', 'vca.in').ok).toBe(false);
  });

  it('has an output jack on every module but the Out, and each CV input has an amount knob', () => {
    for (const m of MODULES) {
      expect(JACKS.some((j) => j.id === `${m.id}.out`)).toBe(m.id !== 'out');
      for (const i of m.inputs.filter((x) => x.cv)) expect(m.controls.some((c) => c.id === i.id && c.kind === 'range')).toBe(true);
    }
  });
});

describe('patch bay presets', () => {
  it('are all valid patches that end at the Out', () => {
    expect(PRESETS).toHaveLength(4);
    for (const p of PRESETS) {
      const patch = patchOfPreset(p);
      expect(patch.length).toBeGreaterThan(4);
      expect(patch.some((c) => c.to === 'out.in')).toBe(true);
      for (const k of Object.keys(p.knobs)) expect(Object.keys(defaultKnobs()), `${p.id}: ${k}`).toContain(k);
      for (const n of p.score) expect(n.key >= 0 && n.key < KEYS && n.at >= 0 && n.at + n.len <= 8).toBe(true);
    }
  });

  it('resolves to the nodes the engine connects', () => {
    const wobble = resolve(patchOfPreset(PRESETS[0]!));
    expect(wobble).toEqual([
      { src: 'vco1', dst: 'vcf' },
      { src: 'vco2', dst: 'vcf' },
      { src: 'lfo', dst: 'vcf.cut' },
      { src: 'env', dst: 'vca.cv' },
      { src: 'vcf', dst: 'vca' },
      { src: 'vca', dst: 'out' },
    ]);
    const bleeps = resolve(patchOfPreset(PRESETS[2]!));
    expect(bleeps).toContainEqual({ src: 'vco2', dst: 'vco1.pitch' });
    expect(bleeps).toContainEqual({ src: 'delay', dst: 'vcf' });
    expect(bleeps).toContainEqual({ src: 'vcf', dst: 'delay' });
  });

  it('counts the cables on each CV input, so an unused one stays at 0', () => {
    const load = cvLoad(patchOfPreset(PRESETS[1]!));
    expect(load.get('vcf.cut')).toBe(2);
    expect(load.get('vca.cv')).toBe(1);
    expect(load.get('vco1.pitch')).toBeUndefined();
  });

  it('keeps a melody monophonic: notes never overlap', () => {
    for (const p of PRESETS) {
      const s = [...p.score].sort((a, b) => a.at - b.at);
      s.forEach((n, i) => i && expect(n.at).toBeGreaterThanOrEqual(s[i - 1]!.at + s[i - 1]!.len));
    }
  });
});

describe('patch bay loop safety', () => {
  it('soft-clips the delay output: unity near zero, odd, monotonic and never past the ceiling', () => {
    expect(softClip(0)).toBe(0);
    expect(softClip(0.01) / 0.01).toBeCloseTo(1, 2);
    let last = -Infinity;
    for (let x = -50; x <= 50; x += 0.25) {
      const y = softClip(x);
      expect(Math.abs(y)).toBeLessThanOrEqual(SOFT_CEIL);
      expect(y).toBeGreaterThanOrEqual(last);
      expect(softClip(-x)).toBeCloseTo(-y, 12);
      last = y;
    }
  });

  it('keeps a worst-case loop bounded: resonant filter gain times the clipped delay swing', () => {
    // delay -> clip -> trim 0.75 -> filter (gain <= Q 14 + headroom) -> delay, feedback 0.75: stays finite.
    let level = 1;
    for (let i = 0; i < 200; i++) level = softClip(level * 0.75 * 20 + 0.75 * level);
    expect(Number.isFinite(level)).toBe(true);
    expect(level).toBeLessThanOrEqual(SOFT_CEIL);
  });
});

describe('patch bay short labels', () => {
  it('never shows a pick value longer than five characters', () => {
    for (const m of MODULES) for (const c of m.controls) if (c.kind === 'pick') for (const o of c.options) expect(fmtValue(c, o).length).toBeLessThanOrEqual(5);
  });
});

describe('patch bay knobs', () => {
  it('maps slider positions to values and back, on both scales', () => {
    const lin = MODULES[0]!.controls[1] as RangeCtl;
    expect(toValue(lin, 0)).toBe(-24);
    expect(toValue(lin, 1)).toBe(24);
    expect(toValue(lin, 0.5)).toBe(0);
    const log = MODULES.find((m) => m.id === 'vcf')!.controls[1] as RangeCtl;
    expect(toValue(log, 0)).toBe(60);
    expect(toValue(log, 1)).toBe(8000);
    for (const v of [100, 800, 4000]) expect(toValue(log, toPos(log, v))).toBeCloseTo(v, -1);
    expect(fmtValue(lin, 7)).toBe('+7 st');
  });
});

describe('patch bay keys', () => {
  it('finds black keys on top and white keys below, across the whole strip', () => {
    for (let k = 0; k < KEYS; k++) {
      const s = keySpan(k);
      expect(keyAt(s.x + s.w / 2, s.black ? 0.2 : 0.9)).toBe(k);
    }
    expect(keyAt(-1, 0.9)).toBe(0);
    expect(keyAt(2, 0.9)).toBe(12);
  });

  it('slides across keys without a new gate and keeps the gate until the last finger lifts', () => {
    const f = new Fingers();
    expect(f.down(1, 0)).toEqual({ pitch: 0, gate: 'on' });
    expect(f.move(1, 0)).toEqual({});
    expect(f.move(1, 2)).toEqual({ pitch: 2 });
    expect(f.down(2, 7)).toEqual({ pitch: 7 });
    expect([...f.pressed].sort((a, b) => a - b)).toEqual([2, 7]);
    expect(f.up(2)).toEqual({ pitch: 2 });
    expect(f.up(1)).toEqual({ gate: 'off' });
    expect(f.up(1)).toEqual({});
    expect(f.last).toBeUndefined();
  });
});

describe('patch bay cables', () => {
  const a = { x: 10, y: 20 };
  const b = { x: 210, y: 20 };
  it('starts and ends on the jacks and hangs below the chord', () => {
    const pts = cablePoints(a, b, 0, 1);
    expect(pts[0]).toEqual(a);
    expect(pts.at(-1)).toEqual(b);
    expect(cableAt(a, b, 0, 1, 0.5).y).toBeGreaterThan(40);
  });

  it('measures the distance to the rope, small on it and large away from it', () => {
    const mid = cableAt(a, b, 2, 4, 0.5);
    expect(distanceToCable(a, b, 2, 4, mid)).toBeLessThan(0.5);
    expect(distanceToCable(a, b, 2, 4, { x: mid.x, y: mid.y - 80 })).toBeGreaterThan(60);
  });
});

describe('patch bay cable floor', () => {
  it('keeps a rope between uneven plugs above the floor', () => {
    const floor = 548;
    for (const [a, b] of [
      [{ x: 35, y: 532 }, { x: 900, y: 36 }],
      [{ x: 400, y: 40 }, { x: 60, y: 540 }],
      [{ x: 100, y: 300 }, { x: 700, y: 310 }],
    ] as const) {
      for (const t of [0, 1.3, 2.7]) for (const p of cablePoints(a, b, t, 2, floor)) expect(p.y).toBeLessThanOrEqual(floor + 1e-6);
    }
  });

  it('lets the curve touch the floor exactly at the bound', () => {
    const c = deepest(500, 100, 560);
    const lowest = (500 * 100 - c * c) / (500 - 2 * c + 100);
    expect(lowest).toBeCloseTo(560, 6);
  });

  it('hangs straight when a plug sits below the floor, and is free without one', () => {
    expect(deepest(600, 100, 560)).toBe(600);
    expect(deepest(100, 200, Infinity)).toBe(Infinity);
  });
});
