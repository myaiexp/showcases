// The Paper.js stage's contain fit of a scene into views of any size
import { describe, expect, it } from 'vitest';
import { fitScene } from '../packages/paper-js/shared/fit.ts';

describe('fitScene', () => {
  it('fits a scene taller than the card by its height', () => {
    const fit = fitScene([560, 320], [800, 600]);
    expect(fit?.zoom).toBeCloseTo(320 / 600);
    expect(fit?.center).toEqual([400, 300]);
  });

  it('zooms in when the view is larger than the scene', () => {
    expect(fitScene([1200, 720], [800, 600])?.zoom).toBeCloseTo(1.2);
  });

  it('fits by width in a narrow phone view', () => {
    expect(fitScene([340, 320], [800, 600])?.zoom).toBeCloseTo(340 / 800);
  });

  it('gives null for a zero, negative or non-finite side', () => {
    expect(fitScene([0, 320], [800, 600])).toBeNull();
    expect(fitScene([560, 320], [0, 600])).toBeNull();
    expect(fitScene([560, -1], [800, 600])).toBeNull();
    expect(fitScene([560, Number.NaN], [800, 600])).toBeNull();
  });
});
