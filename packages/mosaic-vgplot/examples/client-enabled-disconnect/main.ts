// client.enabled = false freezes a client; setting it back to true refreshes it
import { Query, count, type FilterExpr } from '@uwdata/mosaic-sql';
import { MosaicClient } from '@uwdata/mosaic-core';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 120, hint: 'Brush the histogram, then switch the counter off and brush again' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));
  const brush = vg.Selection.intersect();

  const label = document.createElement('div');
  label.style.cssText = 'font-size:20px;min-height:1.6em;text-align:center';
  label.textContent = '…';
  let n = '…';
  const paint = (): void => {
    label.textContent = `${n} penguins selected (client ${client.enabled ? 'enabled' : 'DISABLED'})`;
    label.style.color = client.enabled ? 'var(--fg-1)' : 'var(--fg-3, #888)';
  };

  class Counter extends MosaicClient {
    override query(filter?: FilterExpr) {
      return Query.from('penguins').select({ n: count() }).where(filter ?? []);
    }
    override queryResult(data: { toArray(): { n: number }[] }) {
      n = String(data.toArray()[0]!.n);
      paint();
      return this;
    }
  }
  const client = new Counter(brush);
  vg.coordinator().connect(client);
  stage.onDispose(() => vg.coordinator().disconnect(client));

  const plot = vg.plot(
    vg.rectY(vg.from('penguins'), { x: vg.bin('body_mass'), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
    vg.intervalX({ as: brush }),
    vg.width(stage.width),
    vg.height(stage.preview ? 80 : stage.height),
  );
  const toggle = (): void => {
    client.enabled = !client.enabled;
    paint();
  };
  stage.show(vg.vconcat(label, plot));

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    let round = 0;
    stage.repeat(async () => {
      const at = round++ % 2 === 0 ? [0.1, 0.4] : [0.4, 0.8];
      await stage.ghost.sweep(plot, [at[0]!, at[0]! + 0.1], [at[0]!, at[1]!], 1000);
      await stage.wait(700);
      toggle();
    }, 600);
  } else {
    const button = document.createElement('button');
    button.textContent = 'Toggle client.enabled';
    button.addEventListener('click', toggle);
    stage.show(button);
  }
  return stage.dispose;
};

export default mount;
