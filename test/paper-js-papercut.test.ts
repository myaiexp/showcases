// Papercut snowflake, headless: cuts then unfold and refold must finish, with the wedge back and visible
import paper from 'paper';
import { expect, it } from 'vitest';
import { createFlake } from '../packages/paper-js/examples/papercut-snowflake/flake.ts';
import { computeLayout } from '../packages/paper-js/examples/papercut-snowflake/layout.ts';
import { plan } from '../packages/paper-js/examples/papercut-snowflake/script.ts';
import { createWedge } from '../packages/paper-js/examples/papercut-snowflake/wedge.ts';

it('unfolds and refolds after cuts, loop after loop', () => {
  const scope = new paper.PaperScope();
  scope.setup(new paper.Size(560, 320));
  let now = 0;
  const timers: { at: number; fn: () => void }[] = [];
  const stage = { after: (ms: number, fn: () => void) => void timers.push({ at: now + ms, fn }) } as never;
  const run = (ms: number): void => {
    for (let i = 0; i < ms / 16; i++) {
      now += 16;
      for (const t of timers.filter((t) => t.at <= now)) {
        timers.splice(timers.indexOf(t), 1);
        t.fn();
      }
      (scope.view as unknown as { emit(type: string, e: object): void }).emit('frame', { delta: 0.016, time: now / 1000, count: i });
    }
  };
  const fx = new paper.Group();
  let flake: ReturnType<typeof createFlake> | null = null;
  const wedge = createWedge(fx, '#ffffff', () => flake?.setShape(wedge.item), true, 'arc');
  flake = createFlake(stage, wedge, () => undefined);
  flake.layout(computeLayout(560, 320, 0, 0));
  expect(wedge.group.visible).toBe(true);
  expect(flake.state).toBe('folded');

  for (let loop = 0; loop < 3; loop++) {
    wedge.reset('arc');
    for (const pts of plan()) {
      const shape = new paper.Path({ segments: pts.map(([x, y]) => new paper.Point(x, y)), insert: false });
      shape.simplify(2.5);
      shape.closed = true;
      expect(wedge.cut(shape)).toBe(true);
    }
    flake.unfold();
    run(2600);
    expect(flake.state).toBe('open');
    flake.fold();
    run(2200);
    expect(flake.state).toBe('folded');
    expect(wedge.group.visible).toBe(true);
  }
});
