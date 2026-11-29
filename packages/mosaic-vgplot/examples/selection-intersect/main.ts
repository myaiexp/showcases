// Selection.intersect ANDs every brush together
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 150, hint: 'Brush body mass, then flipper length, and watch the highlighted penguins' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  // Both histograms publish their brush into this one selection.
  const selection = vg.Selection.intersect();

  const w = stage.preview ? Math.floor(stage.width / 2) : stage.width;
  const histogram = (field: string, h: number, width: number) =>
    vg.plot(
      vg.rectY(vg.from('penguins'), { x: vg.bin(field), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
      vg.intervalX({ as: selection }),
      vg.xLabel(field),
      vg.yTickFormat('s'),
      vg.width(width),
      vg.height(h),
    );
  const mass = histogram('body_mass', stage.preview ? 85 : 150, w);
  const flipper = histogram('flipper_length', stage.preview ? 85 : 150, w);

  // The scatterplot is not filtered: it highlights whatever the selection resolves to.
  const scatter = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'orchid', r: 3 }),
    vg.highlight({ by: selection }),
    vg.xDomain([30, 62]),
    vg.width(stage.preview ? w : stage.width),
    vg.height(stage.preview ? 170 : 260),
  );

  const readout = stage.readout();
  const show = (): void => {
    readout.textContent = `${selection.clauses.length} clause(s) held, active value = ${JSON.stringify(selection.value)}`;
  };
  show();
  selection.addEventListener('value', show);
  stage.onDispose(() => selection.removeEventListener('value', show));

  if (stage.preview) {
    stage.show(vg.hconcat(vg.vconcat(mass, flipper), scatter));
    await stage.ghost.drawn(mass);
    stage.repeat(async () => {
      await stage.ghost.sweep(mass, [0.1, 0.3], [0.2, 0.55], 1300);
      await stage.wait(500);
      await stage.ghost.sweep(flipper, [0.5, 0.7], [0.55, 0.95], 1300);
      await stage.wait(900);
      stage.ghost.brush(mass, null);
      stage.ghost.brush(flipper, null);
    });
  } else {
    stage.show(vg.vconcat(vg.hconcat(mass, flipper), scatter));
  }
  return stage.dispose;
};

export default mount;
