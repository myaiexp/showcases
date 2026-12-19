// The watch home screen's pure maths: hex cells, the lens, the nearest cell, the timer dial
import { describe, expect, it } from 'vitest';
import {
  ZOOM_MAX,
  ZOOM_MIN,
  angleAround,
  cellDistance,
  clampZoom,
  clock,
  hexCells,
  lensOpacity,
  lensScale,
  minutesFromAngle,
  nearestCell,
  zoomFromCrown,
} from '../packages/motion/examples/watch-home/hex.ts';
import { APPS, GLYPHS } from '../packages/motion/examples/watch-home/icons.ts';

describe('hexCells', () => {
  const cells = hexCells(3);
  it('makes 1, 7, 19, 37 cells', () => {
    expect([0, 1, 2, 3].map((n) => hexCells(n).length)).toEqual([1, 7, 19, 37]);
  });
  it('orders from the centre outwards, ring 1 starting east', () => {
    expect(cells[0]).toMatchObject({ i: 0, ring: 0, x: 0, y: 0 });
    expect(cells.slice(1, 7).every((c) => c.ring === 1)).toBe(true);
    expect(cells[1]!.x).toBeCloseTo(1);
    expect(cells[1]!.y).toBeCloseTo(0);
    expect(cells[4]!.x).toBeCloseTo(-1);
    expect(cells.map((c) => c.i)).toEqual(cells.map((_, i) => i));
  });
  it('keeps neighbours one spacing apart', () => {
    for (const c of cells.slice(1, 7)) expect(Math.hypot(c.x, c.y)).toBeCloseTo(1);
  });
});

describe('the lens', () => {
  it('swells in the middle and shrinks to the rim', () => {
    expect(lensScale(0, 100)).toBeGreaterThan(1.1);
    expect(lensScale(100, 100)).toBeLessThan(0.2);
    expect(lensScale(300, 100)).toBeCloseTo(0.1);
  });
  it('never grows as the distance does', () => {
    let s = Infinity;
    let o = Infinity;
    for (let d = 0; d <= 160; d += 4) {
      expect(lensScale(d, 100)).toBeLessThanOrEqual(s + 1e-9);
      expect(lensOpacity(d, 100)).toBeLessThanOrEqual(o + 1e-9);
      s = lensScale(d, 100);
      o = lensOpacity(d, 100);
    }
  });
  it('fades the rim but not the middle', () => {
    expect(lensOpacity(30, 100)).toBe(1);
    expect(lensOpacity(110, 100)).toBeLessThan(0.1);
  });
});

describe('nearestCell', () => {
  const cells = hexCells(3);
  it('is the centre with no offset, and follows a drag', () => {
    expect(nearestCell(cells, 60, 1, 0, 0)).toBe(0);
    // Dragging the field 60px left brings the east neighbour (cell 1) to the middle.
    expect(nearestCell(cells, 60, 1, -60, 0)).toBe(1);
    expect(nearestCell(cells, 60, 1, 60, 0)).toBe(4);
  });
  it('accounts for zoom', () => {
    expect(cellDistance(cells[1]!, 60, 1.5, 0, 0)).toBeCloseTo(90);
    expect(nearestCell(cells, 60, 1.5, -90, 0)).toBe(1);
  });
});

describe('crown zoom', () => {
  it('clamps to its range', () => {
    expect(clampZoom(9)).toBe(ZOOM_MAX);
    expect(clampZoom(0)).toBe(ZOOM_MIN);
  });
  it('zooms in when dragged up or scrolled up, out the other way', () => {
    expect(zoomFromCrown(1, { dragDy: -50 })).toBeGreaterThan(1);
    expect(zoomFromCrown(1, { wheelDy: 100 })).toBeLessThan(1);
    expect(zoomFromCrown(ZOOM_MAX, { dragDy: -500 })).toBe(ZOOM_MAX);
  });
});

describe('timer dial', () => {
  it('reads the angle clockwise from the top', () => {
    expect(angleAround(0, 0, 0, -10)).toBeCloseTo(0);
    expect(angleAround(0, 0, 10, 0)).toBeCloseTo(90);
    expect(angleAround(0, 0, 0, 10)).toBeCloseTo(180);
    expect(angleAround(0, 0, -10, 0)).toBeCloseTo(270);
  });
  it('snaps to whole minutes of an hour', () => {
    expect(minutesFromAngle(90)).toBe(15);
    expect(minutesFromAngle(181)).toBe(30);
    expect(minutesFromAngle(359.9)).toBe(0);
    expect(minutesFromAngle(-90)).toBe(45);
  });
  it('formats m:ss, rounding up so zero shows only at the end', () => {
    expect(clock(0)).toBe('0:00');
    expect(clock(59.2)).toBe('1:00');
    expect(clock(725)).toBe('12:05');
  });
});

describe('the app list', () => {
  it('has an app and a glyph for every cell', () => {
    expect(APPS).toHaveLength(hexCells(3).length);
    for (const a of APPS) expect(GLYPHS[a.glyph]).toBeTruthy();
    expect(new Set(APPS.map((a) => a.name)).size).toBe(APPS.length);
  });
  it('puts the three real apps where main.ts opens them', () => {
    expect([APPS[0]!.name, APPS[1]!.name, APPS[4]!.name]).toEqual(['Activity', 'Timer', 'Weather']);
  });
});
