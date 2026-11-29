// Hand-built selection clauses (source, predicate, value) drive a filtered histogram
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 240, hint: 'Pick a mass range: a clause is built from it and published' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const selection = vg.Selection.intersect();
  const source = { reset() {} }; // anything can be a clause source
  const [lo, hi] = [vg.Param.value(3000), vg.Param.value(4500)];

  let activations = 0;
  const publish = (): void => {
    const value = [lo.value as number, hi.value as number];
    selection.update({
      source,
      clients: new Set(),
      predicate: vg.isBetween('body_mass', value),
      value,
    } as never);
  };
  const onActivate = (): void => void (activations += 1);
  selection.addEventListener('activate', onActivate);

  const plot = vg.plot(
    vg.rectY(vg.from('penguins', { filterBy: selection }), { x: vg.bin('flipper_length'), y: vg.count(), fill: 'orchid', inset: 0.5 }),
    vg.xDomain([170, 235]),
    vg.yDomain([0, 60]),
    vg.width(stage.width),
    vg.height(stage.preview ? 150 : 240),
  );

  const readout = stage.readout();
  const show = (): void => {
    readout.textContent = `predicate: ${selection.predicate(null)}   activations: ${activations}`;
  };
  selection.addEventListener('value', show);
  stage.onDispose(() => {
    selection.removeEventListener('value', show);
    selection.removeEventListener('activate', onActivate);
  });

  const move = (a: number, b: number): void => {
    lo.update(a);
    hi.update(b);
    selection.activate({ source, clients: new Set(), predicate: vg.isBetween('body_mass', [a, b]), value: [a, b] } as never);
    publish();
    show();
  };

  if (stage.preview) {
    stage.show(plot);
    let t = 0;
    move(3000, 4000);
    stage.every(900, () => {
      t += 1;
      const a = 2800 + (t % 5) * 450;
      move(a, a + 1000);
    });
  } else {
    stage.show(
      vg.vconcat(
        vg.hconcat(
          vg.slider({ label: 'From', min: 2700, max: 5500, step: 50, as: lo }),
          vg.slider({ label: 'To', min: 3000, max: 6300, step: 50, as: hi }),
        ),
        plot,
      ),
    );
    const onChange = (): void => {
      move(lo.value as number, hi.value as number);
    };
    lo.addEventListener('value', onChange);
    hi.addEventListener('value', onChange);
    stage.onDispose(() => {
      lo.removeEventListener('value', onChange);
      hi.removeEventListener('value', onChange);
    });
    publish();
  }
  return stage.dispose;
};

export default mount;
