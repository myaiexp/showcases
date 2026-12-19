// Northern lights: the pure code builders (sky shader, spruces, ghost path)
import { describe, expect, it } from 'vitest';
import { LEVELS, ghostPath, nextLevel, skyCode, spruceCode, spruceCount } from '../packages/css-doodle/examples/northern-lights/sky.ts';

describe('northern lights', () => {
  it('builds a distinct shader per intensity with balanced parentheses', () => {
    const codes = LEVELS.map(skyCode);
    expect(new Set(codes).size).toBe(3);
    for (const c of codes) {
      expect(c.match(/\(/g)?.length).toBe(c.match(/\)/g)?.length);
      expect(c).toContain('@shaders(');
      expect(c).toContain('u_mouse');
    }
  });

  it('scales the spruce count with the width, within bounds', () => {
    expect(spruceCount(100)).toBe(10);
    expect(spruceCount(390)).toBe(15);
    expect(spruceCount(5000)).toBe(56);
  });

  it('seeds the trees so the reflection matches', () => {
    expect(spruceCode(7, 20)).toContain('@seed: 7;');
    expect(spruceCode(7, 20)).toContain('@grid: 20x1');
    expect(spruceCode(7, 20)).not.toBe(spruceCode(8, 20));
  });

  it('keeps the ghost pointer inside the box and cycles levels', () => {
    for (let t = 0; t < 200; t += 0.7) {
      const [x, y] = ghostPath(t);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(1);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(1);
    }
    expect(nextLevel('storm')).toBe('quiet');
  });
});
