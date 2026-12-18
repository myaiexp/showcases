// Guilloché note, headless: the plate builds at draft and full resolution within its time budget
import paper from 'paper';
import { expect, it } from 'vitest';
import { DEFAULT_STATE, createPlate } from '../packages/paper-js/examples/guilloche-note/plate.ts';
import { engrave, pendingHeroes } from '../packages/paper-js/examples/guilloche-note/rosette.ts';

/** Item's internal bounds getters that take a matrix, as View#draw uses them for buffered groups. */
interface Bounded {
  getPreviewBounds(matrix: paper.Matrix): paper.Rectangle;
  getStrokeBounds(matrix: paper.Matrix): paper.Rectangle;
}

function time<T>(fn: () => T): [T, number] {
  const t = performance.now();
  const out = fn();
  return [out, performance.now() - t];
}

function segments(g: paper.Group): number {
  return g.getItems({ class: paper.Path }).reduce((n, p) => n + (p as paper.Path).segments.length, 0);
}

it('builds the fixed engraving, numerals and rosettes, with a few hero lines left to engrave', () => {
  const scope = new paper.PaperScope();
  scope.setup(new paper.Size(800, 400));
  const plate = createPlate(DEFAULT_STATE);
  plate.rosettes('full'); // warm up the JIT
  plate.fixed('full');
  const [, fixed] = time(() => plate.fixed('full'));
  plate.numerals();
  expect(plate.back.getItems({ class: paper.CompoundPath }).length).toBeGreaterThanOrEqual(2);
  const [, draft] = time(() => plate.rosettes('draft'));
  const draftSegs = segments(plate.big) + segments(plate.small);
  const [, full] = time(() => plate.rosettes('full'));
  const fullSegs = segments(plate.big) + segments(plate.small);
  const heroes = [...pendingHeroes(plate.big), ...pendingHeroes(plate.small)];
  expect(heroes.length).toBeGreaterThanOrEqual(3);
  engrave(heroes[0]!, 0.7);
  expect(heroes[0]!.strokeProfile?.length).toBeGreaterThan(0);
  expect(draftSegs).toBeLessThan(fullSegs / 3);
  // Quiet-machine budgets are ~150 ms full, ~30 ms draft; this box is shared, so assert the shape and loose caps.
  expect(draft).toBeLessThan(full / 2 + 20);
  expect(full).toBeLessThan(1500);
  expect(fixed).toBeLessThan(1500);
  expect(plate.big.children.every((c) => !(c.parent instanceof paper.CompoundPath))).toBe(true);
}, 30000);

it('builds the extremes of every slider within budget', () => {
  const scope = new paper.PaperScope();
  scope.setup(new paper.Size(800, 400));
  for (const state of [
    { lobes: 5, reach: 0.6, lines: 10, swell: 0 },
    { lobes: 13, reach: 2.2, lines: 44, swell: 1 },
    { lobes: 5, reach: 2.2, lines: 44, swell: 1 },
  ]) {
    const plate = createPlate({ ...DEFAULT_STATE, ...state });
    const [, ms] = time(() => plate.rosettes('full'));
    expect(ms).toBeLessThan(1500);
    expect(plate.big.children.length).toBeGreaterThan(10);
  }
});

it('keeps its rosettes drawn after engraving: lines intact, buffer bounds on the rosette, upright and turned', () => {
  const scope = new paper.PaperScope();
  scope.setup(new paper.Size(800, 400));
  const plate = createPlate(DEFAULT_STATE);
  plate.fixed('full');
  plate.rosettes('full');
  const view = scope.view.bounds;
  for (const area of [new paper.Rectangle(0, 0, 780, 380), new paper.Rectangle(0, 0, 300, 600)]) {
    plate.layout(area, view, 10);
    for (const spin of [plate.big, plate.small]) {
      const frame = spin.parent as paper.Group;
      const lines = spin.children.length;
      const length = spin.children.reduce((n, c) => n + (c as paper.Path).length, 0);
      // The view draws a buffered group into a canvas placed by getPreviewBounds(viewMatrix): it must match the stroke bounds.
      for (const hero of pendingHeroes(spin)) engrave(hero, 0.7);
      const m = frame.globalMatrix;
      // The matrix-taking forms are Paper internals (untyped); the public previewBounds would not apply the
      // view matrix the way the buffered draw does, and that double application is what this test guards.
      const bounded = frame as unknown as Bounded;
      const preview = bounded.getPreviewBounds(m);
      const stroke = bounded.getStrokeBounds(m);
      expect(spin.children.length).toBe(lines);
      expect(spin.children.reduce((n, c) => n + (c as paper.Path).length, 0)).toBeGreaterThan(length * 0.9);
      expect(preview.center.getDistance(stroke.center)).toBeLessThan(stroke.width * 0.05);
      expect(preview.width).toBeGreaterThan(stroke.width * 0.9);
      plate.rosettes('full'); // next area starts from plain lines again
    }
  }
}, 60000);
