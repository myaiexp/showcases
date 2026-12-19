// The photo library's pure logic: justified rows, pinch to columns, page and dismiss decisions
import { describe, expect, it } from 'vitest';
import { PHOTOS, TRIPS, photosOf } from '../packages/motion/examples/photo-library/data.ts';
import {
  MAX_COLS,
  MIN_COLS,
  activeIndex,
  centreScroll,
  colsFromPinch,
  dismissFromRelease,
  fitBox,
  justify,
  pageFromRelease,
  panLimit,
} from '../packages/motion/examples/photo-library/layout.ts';
import { artHtml, mix } from '../packages/motion/examples/photo-library/photos.ts';

const aspects = photosOf(0).map((p) => p.aspect);

describe('justify', () => {
  it('fills every row but the last to the full width, with no overlap', () => {
    for (const cols of [2, 3, 4, 5, 6]) {
      const { rects, height } = justify(aspects, 640, 4, cols);
      const rows = new Map<number, typeof rects>();
      for (const r of rects) rows.set(r.y, [...(rows.get(r.y) ?? []), r]);
      const ys = [...rows.keys()].sort((a, b) => a - b);
      ys.slice(0, -1).forEach((y) => {
        const row = rows.get(y)!.sort((a, b) => a.x - b.x);
        expect(row[0]!.x).toBe(0);
        expect(row.at(-1)!.x + row.at(-1)!.w).toBe(640);
        row.slice(1).forEach((r, i) => expect(r.x - (row[i]!.x + row[i]!.w)).toBe(4));
      });
      const last = rects.reduce((m, r) => Math.max(m, r.y + r.h), 0);
      expect(height).toBe(last);
    }
  });
  it('makes rows shorter and more numerous as columns grow', () => {
    const rowsAt = (c: number): number => new Set(justify(aspects, 640, 4, c).rects.map((r) => r.y)).size;
    expect(rowsAt(2)).toBeGreaterThanOrEqual(rowsAt(6));
    expect(justify(aspects, 640, 4, 6).height).toBeLessThan(justify(aspects, 640, 4, 2).height);
  });
  it('keeps each photo near its aspect ratio', () => {
    justify(aspects, 640, 4, 3).rects.forEach((r, i) => expect(r.w / r.h).toBeCloseTo(aspects[i]!, 0));
  });
  it('copes with no width and no photos', () => {
    expect(justify(aspects, 0, 4, 3).height).toBe(0);
    expect(justify([], 300, 4, 3)).toEqual({ rects: [], height: 0 });
  });
});

describe('gesture decisions', () => {
  it('maps a spreading pinch to fewer columns, inside the limits', () => {
    expect(colsFromPinch(4, 1)).toBe(4);
    expect(colsFromPinch(4, 2)).toBe(MIN_COLS);
    expect(colsFromPinch(4, 0.5)).toBe(MAX_COLS);
    expect(colsFromPinch(3, 0.01)).toBe(MAX_COLS);
    expect(colsFromPinch(3, 100)).toBe(MIN_COLS);
  });
  it('pages by where the release would come to rest', () => {
    expect(pageFromRelease(-40, 0, 600, 3, 30)).toBe(0);
    expect(pageFromRelease(-250, 0, 600, 3, 30)).toBe(1);
    expect(pageFromRelease(-40, -900, 600, 3, 30)).toBe(1);
    expect(pageFromRelease(80, 1200, 600, 3, 30)).toBe(-1);
    expect(pageFromRelease(-400, -900, 600, 29, 30)).toBe(0);
    expect(pageFromRelease(400, 900, 600, 0, 30)).toBe(0);
  });
  it('dismisses on a long drag down or a flick, never up', () => {
    expect(dismissFromRelease(40, 0, 500)).toBe(false);
    expect(dismissFromRelease(160, 0, 500)).toBe(true);
    expect(dismissFromRelease(20, 900, 500)).toBe(true);
    expect(dismissFromRelease(-200, -900, 500)).toBe(false);
  });
});

describe('geometry helpers', () => {
  it('finds the trip under the sticky header', () => {
    const tops = [0, 400, 900];
    expect(activeIndex(tops, 0, 56)).toBe(0);
    expect(activeIndex(tops, 350, 56)).toBe(1);
    expect(activeIndex(tops, 5000, 56)).toBe(2);
  });
  it('fits a photo inside the stage', () => {
    expect(fitBox(2, 400, 300, 0)).toEqual({ w: 400, h: 200 });
    expect(fitBox(0.5, 400, 300, 10)).toEqual({ w: 140, h: 280 });
  });
  it('lets a zoomed photo pan only as far as its edges', () => {
    expect(panLimit(300, 400, 1)).toBe(0);
    expect(panLimit(300, 400, 2)).toBe(100);
    expect(panLimit(400, 400, 4)).toBe(600);
  });
  it('centres a thumbnail in the strip without overscrolling', () => {
    expect(centreScroll(10, 48, 300, 1000)).toBe(0);
    expect(centreScroll(500, 48, 300, 1000)).toBe(374);
    expect(centreScroll(990, 48, 300, 1000)).toBe(700);
  });
});

describe('the library', () => {
  it('has thirty photos in five trips of six', () => {
    expect(PHOTOS).toHaveLength(30);
    expect(TRIPS).toHaveLength(5);
    TRIPS.forEach((_, i) => expect(photosOf(i)).toHaveLength(6));
    expect(PHOTOS.map((p) => p.n)).toEqual(PHOTOS.map((_, i) => i));
  });
  it('draws each photo the same way every time, and differently from the next', () => {
    expect(artHtml(PHOTOS[3]!)).toBe(artHtml(PHOTOS[3]!));
    expect(artHtml(PHOTOS[3]!)).not.toBe(artHtml(PHOTOS[4]!));
    expect(artHtml(PHOTOS[0]!)).toContain(`viewBox="0 0 ${Math.round(PHOTOS[0]!.aspect * 100)} 100"`);
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
  });
});
