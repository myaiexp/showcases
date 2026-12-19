import { describe, expect, it } from 'vitest';
import { Bookings } from '../packages/tone-js/examples/firefly-field/booking.ts';
import { FIREFLIES, FLY_COUNT } from '../packages/tone-js/examples/firefly-field/data.ts';
import { brightness, compassAt, FAR, NEAR, project, pullAt, pullEnv, toHead, wrap, worldAt, yawAt } from '../packages/tone-js/examples/firefly-field/flight.ts';

const bearingOf = (x: number, z: number): number => Math.atan2(x, z);

describe('firefly flight', () => {
  it('rotates head-space positions by minus the head turn', () => {
    for (let i = 0; i < FLY_COUNT; i++) {
      const p = worldAt(i, 12.5);
      for (const yaw of [0.4, -1.1, 2.6]) {
        const h = toHead(p, yaw);
        expect(wrap(bearingOf(h.x, h.f) - (bearingOf(p.x, p.z) - yaw))).toBeCloseTo(0, 9);
        expect(Math.hypot(h.x, h.f)).toBeCloseTo(Math.hypot(p.x, p.z), 9);
        expect(h.y).toBe(p.y);
      }
    }
  });

  it('keeps every path bounded, with and without a call', () => {
    for (let i = 0; i < FLY_COUNT; i++) {
      for (let t = 0; t < 600; t += 0.7) {
        for (const pull of [0, 0.5, 1]) {
          const p = worldAt(i, t, pull);
          const r = Math.hypot(p.x, p.z);
          expect(r).toBeGreaterThan(1.5);
          expect(r).toBeLessThan(FAR - 1);
          expect(Math.abs(p.y)).toBeLessThan(1.5);
        }
      }
    }
  });

  it('is deterministic', () => {
    expect(worldAt(3, 41.2, 0.3)).toEqual(worldAt(3, 41.2, 0.3));
  });

  it('draws a called firefly in to the call radius', () => {
    for (let i = 0; i < FIREFLIES.length; i++) {
      const p = worldAt(i, 5, 1);
      expect(Math.hypot(p.x, p.z)).toBeCloseTo(1.8, 6);
    }
  });

  it('shapes a pull that rises, holds and fades back to nothing', () => {
    expect(pullEnv(-1)).toBe(0);
    expect(pullEnv(0.4)).toBeGreaterThan(0);
    expect(pullEnv(1.5)).toBe(1);
    expect(pullEnv(5)).toBeLessThan(pullEnv(3));
    expect(pullEnv(40)).toBeLessThan(0.01);
    expect(pullAt([10, 20], 21)).toBeGreaterThan(pullAt([10], 21));
    for (let dt = -1; dt < 30; dt += 0.1) expect(pullEnv(dt)).toBeLessThanOrEqual(1);
  });
});

describe('projection', () => {
  it('puts a point straight ahead at screen centre, on the horizon at eye height', () => {
    const s = project({ x: 0, y: 0, f: 5 }, 560, 320)!;
    expect(s.sx).toBeCloseTo(280, 9);
    expect(s.sy).toBeCloseTo(320 * 0.44, 9);
    expect(s.dist).toBeCloseTo(5, 9);
  });

  it('moves a point right and up on screen, and shrinks it with distance', () => {
    const near = project({ x: 1, y: 0.5, f: 3 }, 560, 320)!;
    const far = project({ x: 1, y: 0.5, f: 9 }, 560, 320)!;
    expect(near.sx).toBeGreaterThan(280);
    expect(near.sy).toBeLessThan(320 * 0.44);
    expect(near.scale).toBeGreaterThan(far.scale);
    expect(brightness(near.dist)).toBeGreaterThan(brightness(far.dist));
  });

  it('keeps anything behind the head, or beside it, off screen', () => {
    expect(project({ x: 0, y: 0, f: -4 }, 560, 320)).toBeNull();
    expect(project({ x: 3, y: 0, f: 0 }, 560, 320)).toBeNull();
    expect(project({ x: 0, y: 0, f: NEAR - 0.01 }, 560, 320)).toBeNull();
    const rotated = toHead({ x: 0, y: 0, z: 4 }, Math.PI);
    expect(project(rotated, 560, 320)).toBeNull();
  });

  it('turning the head brings a side firefly to the centre', () => {
    const east = { x: 4, y: 0, z: 0 };
    expect(project(toHead(east, 0), 560, 320)).toBeNull();
    expect(project(toHead(east, Math.PI / 2), 560, 320)!.sx).toBeCloseTo(280, 6);
  });
});

describe('compass and card turn', () => {
  it('shows ahead up the page and behind down it, inside the circle', () => {
    expect(compassAt({ x: 0, y: 0, f: 5 }).cy).toBeLessThan(0);
    expect(compassAt({ x: 0, y: 0, f: -5 }).cy).toBeGreaterThan(0);
    expect(compassAt({ x: 5, y: 0, f: 0 }).cx).toBeGreaterThan(0);
    const c = compassAt({ x: 40, y: 0, f: 40 });
    expect(Math.hypot(c.cx, c.cy)).toBeLessThanOrEqual(1.000001);
  });

  it('loops seamlessly and varies smoothly', () => {
    expect(yawAt(10)).toBe(yawAt(0));
    let prev = yawAt(0);
    for (let t = 0.05; t <= 10; t += 0.05) {
      expect(Math.abs(yawAt(t) - prev)).toBeLessThan(0.2);
      prev = yawAt(t);
    }
  });

  it('wraps angles', () => {
    expect(Math.abs(wrap(3 * Math.PI))).toBeCloseTo(Math.PI, 9);
    expect(wrap(2 * Math.PI + 0.25)).toBeCloseTo(0.25, 9);
    expect(wrap(-0.5)).toBeCloseTo(-0.5, 9);
  });
});

describe('per-voice bookings', () => {
  it('only ever books forward on a voice', () => {
    const b = new Bookings(2);
    expect(b.book(0, 1, 0.4)).toBe(true);
    expect(b.freeAt(0)).toBeCloseTo(1.4, 9);
    expect(b.book(0, 1.2, 0.4)).toBe(false);
    expect(b.book(0, 0.5, 0.4)).toBe(false);
    expect(b.freeAt(0)).toBeCloseTo(1.4, 9);
    expect(b.book(0, 1.4, 0.2)).toBe(true);
    expect(b.freeAt(1)).toBe(0);
  });

  it('defers a booking past what is already there', () => {
    const b = new Bookings(1);
    b.book(0, 2, 1);
    expect(b.bookAfter(0, 1, 0.5)).toBe(3);
    expect(b.bookAfter(0, 9, 0.5)).toBe(9);
    expect(b.freeAt(0)).toBeCloseTo(9.5, 9);
  });

  it('holds a voice busy through a chorus, so a loop chirp before it is skipped and a call waits', () => {
    const b = new Bookings(1);
    for (let k = 0; k < 4; k++) expect(b.book(0, 5 + k * 0.625, 0.25)).toBe(true);
    b.hold(0, 8.1);
    b.hold(0, 7);
    expect(b.freeAt(0)).toBe(8.1);
    expect(b.book(0, 4.2, 0.3)).toBe(false);
    expect(b.book(0, 6, 0.3)).toBe(false);
    expect(b.bookAfter(0, 5.5, 0.4)).toBe(8.1);
  });

  it('never lets any sequence of bookings move a voice backwards', () => {
    const b = new Bookings(1);
    let at = 0;
    for (let n = 0; n < 200; n++) {
      const t = (n * 7919) % 100 / 4;
      const before = b.freeAt(0);
      if (n % 2) b.book(0, t, 0.3);
      else b.bookAfter(0, t, 0.3);
      expect(b.freeAt(0)).toBeGreaterThanOrEqual(before);
      at = b.freeAt(0);
    }
    expect(at).toBeGreaterThan(0);
  });
});
