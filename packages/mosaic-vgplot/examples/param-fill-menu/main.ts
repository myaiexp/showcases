// A menu sets a Param to a colour name and a histogram's fill follows it
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'Pick a fill colour' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const fill = vg.Param.value('steelblue');
  const plot = vg.plot(
    vg.rectY(vg.from('penguins'), { x: vg.bin('body_mass'), y: vg.count(), fill, inset: 0.5 }),
    vg.yGrid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 160 : stage.height),
  );
  const colours = ['steelblue', 'tomato', 'gold', 'seagreen', 'orchid'];
  const menu = vg.menu({ label: 'Fill', options: colours, as: fill, value: 'steelblue' });
  const readout = stage.readout();
  const show = (v: unknown): void => {
    readout.textContent = `fill.value = "${v}"`;
  };
  show(fill.value);
  fill.addEventListener('value', show);
  stage.onDispose(() => fill.removeEventListener('value', show));

  stage.show(stage.preview ? plot : vg.vconcat(menu, plot));
  if (stage.preview) {
    let i = 0;
    stage.every(900, () => fill.update(colours[++i % colours.length]!));
  }
  return stage.dispose;
};

export default mount;
