// The Phaser showcase games' shared flow (bests for human runs only) and normal maps
import { describe, expect, it } from 'vitest';
import { createFlow } from '../packages/phaser/shared/game/flow.ts';
import { normalsFromHeight, type Pixels } from '../packages/phaser/shared/game/normals.ts';

function memory(): { store: { getItem(k: string): string | null; setItem(k: string, v: string): void }; writes: number } {
  const map = new Map<string, string>();
  const box = {
    writes: 0,
    store: {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        box.writes++;
        map.set(k, v);
      },
    },
  };
  return box;
}

describe('flow', () => {
  it('a card is the autopilot forever and never touches storage', () => {
    const m = memory();
    const flow = createFlow({ slug: 'x', preview: true, storage: m.store });
    const seen: string[] = [];
    flow.on((p) => seen.push(p));
    expect(flow.auto).toBe(true);
    flow.play();
    expect(flow.phase).toBe('attract');
    expect(flow.over(500)).toEqual({ best: null, isNew: false });
    expect(seen).toEqual(['attract']);
    expect(flow.auto).toBe(true);
    expect(m.writes).toBe(0);
  });

  it('records a best only for human runs, and only when it is higher', () => {
    const m = memory();
    const flow = createFlow({ slug: 'x', preview: false, storage: m.store });
    flow.over(99);
    expect(m.writes).toBe(0);
    expect(flow.phase).toBe('attract');
    flow.play();
    expect(flow.auto).toBe(false);
    expect(flow.over(10)).toEqual({ best: 10, isNew: true });
    expect(flow.phase).toBe('over');
    flow.play();
    expect(flow.over(5)).toEqual({ best: 10, isNew: false });
    expect(m.writes).toBe(1);
    expect(createFlow({ slug: 'x', preview: false, storage: m.store }).best).toBe(10);
  });

  it('play() is the only way out of the autopilot', () => {
    const flow = createFlow({ slug: 'y', preview: false, storage: null });
    flow.attract();
    expect(flow.auto).toBe(true);
    flow.play();
    expect(flow.auto).toBe(false);
    expect(flow.over(3).isNew).toBe(true);
    expect(flow.auto).toBe(true);
  });
});

function heights(w: number, h: number, f: (x: number, y: number) => number): Pixels {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = f(x, y);
      data[i + 3] = 255;
    }
  return { width: w, height: h, data };
}

describe('normals', () => {
  it('a flat height map faces straight out', () => {
    const out = normalsFromHeight(heights(6, 5, () => 90));
    for (let i = 0; i < out.data.length; i += 4) {
      expect([out.data[i], out.data[i + 1], out.data[i + 2]]).toEqual([128, 128, 255]);
    }
  });

  it('a ramp rising to the right tilts every interior normal left', () => {
    const out = normalsFromHeight(heights(8, 4, (x) => x * 20));
    for (let y = 1; y < 3; y++)
      for (let x = 1; x < 7; x++) {
        const i = (y * 8 + x) * 4;
        expect(out.data[i]).toBeLessThan(128);
        expect(out.data[i + 1]).toBe(128);
      }
  });

  it('a ramp rising down the image tilts normals up', () => {
    const out = normalsFromHeight(heights(4, 8, (_x, y) => y * 20));
    const i = (4 * 4 + 1) * 4;
    expect(out.data[i + 1]).toBeGreaterThan(128);
  });
});
