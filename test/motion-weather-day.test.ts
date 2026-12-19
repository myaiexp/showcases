// The weather-day showcase's pure logic: hour and strip offset, arcs, page projection, forecasts
import { describe, expect, it } from 'vitest';
import { CITIES } from '../packages/motion/examples/weather-day/data.ts';
import { conditionOf, feelsLike, makeForecast, rainChance, sampleCities, sampleHour } from '../packages/motion/examples/weather-day/forecast.ts';
import { CELL, clockText, cloudX, hourFromOffset, moonAt, offsetFromHour, projectPage, pullProgress, snapOffset, sunAt } from '../packages/motion/examples/weather-day/logic.ts';

describe('hour and strip offset', () => {
  it('round-trips and clamps', () => {
    expect(hourFromOffset(0)).toBe(0);
    expect(hourFromOffset(-5 * CELL)).toBe(5);
    expect(hourFromOffset(40)).toBe(0);
    expect(hourFromOffset(-99 * CELL)).toBe(23);
    expect(offsetFromHour(hourFromOffset(-7.5 * CELL))).toBe(-7.5 * CELL);
  });
  it('snaps to the nearest whole hour', () => {
    expect(snapOffset(-3.4 * CELL)).toBe(-3 * CELL);
    expect(snapOffset(-3.6 * CELL)).toBe(-4 * CELL);
    expect(snapOffset(100) + 0).toBe(0);
  });
  it('writes the clock', () => {
    expect(clockText(0)).toBe('00:00');
    expect(clockText(14.5)).toBe('14:30');
    expect(clockText(23.999)).toBe('00:00');
  });
});

describe('sun and moon arcs', () => {
  it('puts the sun at its top at midday and below the horizon at night', () => {
    expect(sunAt(12.9).elevation).toBeGreaterThan(0.99);
    expect(sunAt(12.9).across).toBeCloseTo(0.5, 1);
    expect(sunAt(2).elevation).toBeLessThan(0);
    expect(sunAt(23).elevation).toBeLessThan(0);
  });
  it('rises and sets at the ends of the day', () => {
    expect(Math.abs(sunAt(6.2).elevation)).toBeLessThan(1e-9);
    expect(sunAt(6.2).across).toBeCloseTo(0, 5);
    expect(sunAt(19.6).across).toBeCloseTo(1, 5);
  });
  it('has the moon up while the sun is down, across midnight', () => {
    expect(moonAt(1).elevation).toBeGreaterThan(0.5);
    expect(moonAt(23).elevation).toBeGreaterThan(0);
    expect(moonAt(12).elevation).toBeLessThan(0);
    expect(moonAt(0).across).toBeGreaterThan(moonAt(22).across);
  });
});

describe('paging and pull', () => {
  it('lands on the page the release would carry to, within one page', () => {
    expect(projectPage(-300, 0, 600, 3, 0)).toBe(1); // dragged half way and past: rounds to 1
    expect(projectPage(-200, 0, 600, 3, 0)).toBe(0);
    expect(projectPage(-200, -1500, 600, 3, 0)).toBe(1); // a flick carries it over
    expect(projectPage(-1500, -9000, 600, 3, 1)).toBe(2); // never more than one page from the start
    expect(projectPage(100, 900, 600, 3, 0)).toBe(0);
    expect(projectPage(-1200, -2000, 600, 3, 2)).toBe(2);
  });
  it('maps a pull to 0..1', () => {
    expect(pullProgress(-10)).toBe(0);
    expect(pullProgress(32, 64)).toBe(0.5);
    expect(pullProgress(500)).toBe(1);
  });
});

describe('clouds', () => {
  it('loops across the scene and shifts by depth', () => {
    expect(cloudX(0, 1, 0, 500, 100, 0, 1)).toBe(-100);
    expect(cloudX(1, 1, 0, 500, 100, 0, 1)).toBe(-100);
    expect(cloudX(0.5, 2, 0, 500, 100, 0, 1)).toBe(-100);
    expect(cloudX(0.25, 1, 0, 500, 100, 40, 0.5)).toBeCloseTo(0.25 * 700 - 100 + 20);
  });
});

describe('forecasts', () => {
  const c = CITIES[0]!.climate;
  it('is deterministic per seed and differs between seeds', () => {
    expect(makeForecast(5, c)).toEqual(makeForecast(5, c));
    expect(makeForecast(5, c)).not.toEqual(makeForecast(6, c));
  });
  it('has 24 sane hours', () => {
    for (const city of CITIES) {
      const f = makeForecast(city.seed, city.climate);
      expect(f).toHaveLength(24);
      for (const h of f) {
        expect(h.cover).toBeGreaterThanOrEqual(0);
        expect(h.cover).toBeLessThanOrEqual(1);
        expect(h.rain).toBeGreaterThanOrEqual(0);
        expect(h.rain).toBeLessThanOrEqual(1);
        expect(h.humidity).toBeGreaterThanOrEqual(20);
        expect(h.wind).toBeGreaterThan(0);
      }
    }
  });
  it('rains where the climate says and keeps dry cities dry', () => {
    const wet = makeForecast(CITIES[0]!.seed, CITIES[0]!.climate);
    const dry = makeForecast(CITIES[1]!.seed, CITIES[1]!.climate);
    expect(Math.max(...wet.map((h) => h.rain))).toBeGreaterThan(0.5);
    expect(Math.max(...dry.map((h) => h.rain))).toBe(0);
    expect(wet[3]!.rain).toBe(0);
    // Rain comes with cloud.
    for (const h of wet) if (h.rain > 0.3) expect(h.cover).toBeGreaterThan(0.6);
  });
  it('is warmer in the afternoon than before dawn', () => {
    const f = makeForecast(CITIES[1]!.seed, CITIES[1]!.climate);
    expect(f[15]!.temp).toBeGreaterThan(f[4]!.temp + 5);
  });
  it('samples between hours and between cities', () => {
    const a = makeForecast(1, c);
    const b = makeForecast(2, c);
    const mid = (a[3]!.temp + a[4]!.temp) / 2;
    expect(sampleHour(a, 3.5, 'temp')).toBeCloseTo(mid);
    expect(sampleHour(a, 99, 'temp')).toBe(a[23]!.temp);
    expect(sampleCities([a, b], 3, 0, 'temp')).toBe(a[3]!.temp);
    expect(sampleCities([a, b], 3, 1, 'temp')).toBe(b[3]!.temp);
    expect(sampleCities([a, b], 3, 0.5, 'temp')).toBeCloseTo((a[3]!.temp + b[3]!.temp) / 2);
    expect(sampleCities([a, b], 3, 7, 'temp')).toBe(b[3]!.temp);
  });
  it('names conditions and rain chance', () => {
    expect(conditionOf(0.1, 0)).toBe('clear');
    expect(conditionOf(0.5, 0)).toBe('partly');
    expect(conditionOf(0.8, 0.1)).toBe('cloudy');
    expect(conditionOf(0.9, 0.6)).toBe('rain');
    expect(rainChance(0, 0)).toBe(0);
    expect(rainChance(1, 1)).toBe(100);
    expect(feelsLike(0, 30, 50)).toBeLessThan(0);
  });
});
