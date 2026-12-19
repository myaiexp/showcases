// Why We Have Seasons: the sun model (declination, subsolar point, day length), the playing script and the layout
import { describe, expect, it } from 'vitest';
import { cardState, LOOP_MS, SOLSTICE, YEAR_MS } from '../packages/d3/examples/daylight/card.ts';
import { explain, fmtHours, fmtLat, readout } from '../packages/d3/examples/daylight/data.ts';
import { arrange } from '../packages/d3/examples/daylight/layout.ts';
import { advance, wrapDay, type State } from '../packages/d3/examples/daylight/state.ts';
import { dateOf, dayLength, declination, subsolar } from '../packages/d3/examples/daylight/sun.ts';

const base: State = { day: 172, hour: 10, lat: 62.2, lon: 25.7, mode: 'year', playing: true };

describe('dayLength', () => {
  it('is about 12 h at every latitude from -60 to 60 at the equinox (day 80)', () => {
    for (let lat = -60; lat <= 60; lat += 5) expect(Math.abs(dayLength(lat, 80) - 12)).toBeLessThan(0.5);
  });
  it('is 24 h at 70N on the June solstice and 0 h in December', () => {
    expect(dayLength(70, 172)).toBe(24);
    expect(dayLength(70, 355)).toBe(0);
  });
  it('mirrors between the hemispheres half a year apart', () => {
    expect(dayLength(-45, 355)).toBeCloseTo(dayLength(45, 172), 1);
  });
  it('is long in the north in June and short in the north in December', () => {
    expect(dayLength(62.2, 172)).toBeGreaterThan(18);
    expect(dayLength(62.2, 355)).toBeLessThan(6);
  });
});

describe('declination and the subsolar point', () => {
  it('never leaves +-23.45 degrees across the year', () => {
    for (let d = 1; d <= 366; d += 0.25) expect(Math.abs(declination(d))).toBeLessThanOrEqual(23.45);
  });
  it('keeps the subsolar latitude within +-23.5 degrees all year, at any hour', () => {
    for (let d = 1; d <= 365; d++) for (const h of [0, 7.5, 13, 22]) expect(Math.abs(subsolar(dateOf(d, h))[1])).toBeLessThanOrEqual(23.5);
  });
  it('peaks at the solstices and crosses zero near the equinoxes', () => {
    expect(declination(172)).toBeGreaterThan(23.3);
    expect(declination(355)).toBeLessThan(-23.3);
    expect(Math.abs(declination(80))).toBeLessThan(1);
  });
  it('puts the sun over longitude ~0 at noon UTC and 15 degrees west an hour later', () => {
    const noon = subsolar(dateOf(100, 12))[0];
    expect(Math.abs(noon)).toBeLessThan(5);
    expect(subsolar(dateOf(100, 13))[0]).toBeCloseTo(noon - 15, 1);
  });
  it('ignores the fraction of the day for the clock: day 172.5 at 12:00 matches day 172', () => {
    expect(subsolar(dateOf(172.5, 12))[0]).toBeCloseTo(subsolar(dateOf(172, 12))[0], 6);
  });
  it('keeps longitude inside [-180, 180]', () => {
    for (let h = 0; h < 24; h += 1.5) expect(Math.abs(subsolar(dateOf(30, h))[0])).toBeLessThanOrEqual(180);
  });
});

describe('state and the card script', () => {
  it('advances a year on the day and a day on the hour, wrapping both', () => {
    expect(advance(base, 1000).day).toBeGreaterThan(172);
    expect(advance({ ...base, day: 365.5 }, 1000).day).toBeLessThan(40);
    expect(advance({ ...base, mode: 'day', hour: 23.5 }, 1000).hour).toBeLessThan(3);
    expect(wrapDay(366)).toBe(1);
    expect(wrapDay(0)).toBe(365);
  });
  it('loops: the script ends where it starts', () => {
    const a = cardState(0);
    const b = cardState(LOOP_MS - 0.001);
    expect(a.day).toBe(SOLSTICE);
    expect(b.day).toBe(SOLSTICE);
    expect(Math.abs((a.hour ?? 0) - (b.hour ?? 0))).toBeLessThan(0.01);
    expect(cardState(YEAR_MS - 1).hour).toBe(12);
    expect(cardState(YEAR_MS + 1).day).toBe(SOLSTICE);
  });
});

describe('readouts and copy', () => {
  it('formats the pin, the day length and the date', () => {
    expect(fmtLat(62.2)).toBe('62.2°N');
    expect(fmtLat(-33.9)).toBe('33.9°S');
    expect(fmtHours(18.7)).toBe('18:42');
    expect(readout(base).date).toBe('21 June');
  });
  it('says why: toward the sun when long, away when short, polar day and night at the extremes', () => {
    expect(explain(62.2, 172)).toMatch(/toward the sun/);
    expect(explain(62.2, 355)).toMatch(/away from the sun/);
    expect(explain(80, 172)).toMatch(/Polar day/);
    expect(explain(80, 355)).toMatch(/Polar night/);
    expect(explain(50, 80)).toMatch(/equinox/);
  });
  it('gives no sunrise inside the polar day', () => {
    expect(readout({ ...base, lat: 80 }).sunrise).toBe('none');
  });
});

describe('arrange', () => {
  it.each([[340, 320], [560, 320]] as const)('lays the %i x %i card out inside its box', (w, h) => {
    const a = arrange(w, h, true);
    for (const r of [a.globe, a.strip, a.plots]) if (r) expect(r.x + r.w).toBeLessThanOrEqual(w);
    expect(a.panel).toBeNull();
    expect(a.plots !== null).toBe(w >= 480);
  });
  it.each([[390, 600], [900, 640], [1200, 720]] as const)('splits the %i x %i full view with no overlap', (w, h) => {
    const a = arrange(w, h, false);
    expect(a.panel).not.toBeNull();
    const p = a.panel!;
    if (a.wide) expect(a.globe.x + a.globe.w).toBeLessThanOrEqual(p.x);
    else expect(a.globe.y + a.globe.h).toBeLessThanOrEqual(p.y);
    expect(p.x + p.w).toBeLessThanOrEqual(w);
    expect(p.y + p.h).toBeLessThanOrEqual(h);
  });
});
