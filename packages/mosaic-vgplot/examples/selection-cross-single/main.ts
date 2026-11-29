// Selection.single with cross: true filters every chart except the one brushed
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 170, hint: 'Brush one histogram: the other recounts. Brush the other: the first brush is dropped' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const selection = vg.Selection.single({ cross: true });
  const histogram = (field: string, fill: string) =>
    vg.plot(
      vg.rectY(vg.from('penguins', { filterBy: selection }), { x: vg.bin(field), y: vg.count(), fill, inset: 0.5 }),
      vg.intervalX({ as: selection }),
      vg.xLabel(field),
      vg.yDomain([0, 60]),
      vg.width(stage.width),
      vg.height(stage.preview ? 95 : stage.height),
    );
  const mass = histogram('body_mass', 'steelblue');
  const bill = histogram('bill_length', 'tomato');
  stage.show(vg.vconcat(mass, bill));

  if (stage.preview) {
    await stage.ghost.drawn(mass);
    stage.repeat(async () => {
      await stage.ghost.sweep(mass, [0.05, 0.2], [0.35, 0.6], 1300);
      await stage.wait(800);
      await stage.ghost.sweep(bill, [0.5, 0.6], [0.2, 0.7], 1300);
      await stage.wait(800);
      stage.ghost.brush(bill, null);
      stage.ghost.brush(mass, null);
    });
  }
  return stage.dispose;
};

export default mount;
