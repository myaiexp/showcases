// Reading selection.clauses, value, active and predicate() while brushing
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 170, hint: 'Brush the histogram and read the selection' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const selection = vg.Selection.intersect();
  const plot = vg.plot(
    vg.rectY(vg.from('penguins'), { x: vg.bin('body_mass'), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
    vg.intervalX({ as: selection }),
    vg.width(stage.width),
    vg.height(stage.preview ? 120 : stage.height),
  );
  stage.show(plot);

  const readout = stage.readout();
  const show = (): void => {
    const active = selection.active;
    const sql = String(selection.predicate(null));
    const lines = [
      `clauses: ${selection.clauses.length}`,
      `value: ${JSON.stringify(selection.value)}`,
      `valueFor(source): ${JSON.stringify(active?.source ? selection.valueFor(active.source) : undefined)}`,
      `predicate: ${sql === '' ? '(none)' : sql}`,
    ];
    readout.textContent = stage.preview ? lines.slice(1, 2).concat(lines.slice(3)).join('  ') : lines.join('\n');
  };
  show();
  selection.addEventListener('value', show);
  stage.onDispose(() => selection.removeEventListener('value', show));

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      await stage.ghost.sweep(plot, [0.2, 0.3], [0.2, 0.6], 1500);
      await stage.wait(900);
      stage.ghost.brush(plot, null);
      await stage.wait(500);
    });
  }
  return stage.dispose;
};

export default mount;
