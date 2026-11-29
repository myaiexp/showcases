// Mean selection-update latency with coordinator.preaggregator on and off
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 150, hint: 'A script brushes the delay histogram; the numbers are the mean time to update both charts' });
  const { vg } = stage;
  const coordinator = vg.coordinator();

  await coordinator.exec(vg.loadParquet('flights', 'data/flights-200k.parquet'));

  const brush = vg.Selection.crossfilter();
  const histogram = (field: string, label: string) =>
    vg.plot(
      vg.rectY(vg.from('flights', { filterBy: brush }), { x: vg.bin(field), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
      vg.intervalX({ as: brush }),
      vg.xLabel(label),
      vg.yTickFormat('s'),
      vg.width(stage.width),
      vg.height(stage.preview ? 85 : stage.height),
    );
  const delay = histogram('delay', 'delay');
  const time = histogram('time', 'time');
  stage.show(vg.vconcat(delay, time));
  const readout = stage.readout();
  readout.textContent = 'measuring…';
  await stage.ghost.drawn(delay);

  async function measure(on: boolean): Promise<number> {
    coordinator.preaggregator.enabled = on;
    coordinator.clear({ clients: false }); // no cached answers
    const spans: [number, number][] = [[0.05, 0.3], [0.1, 0.4], [0.2, 0.55], [0.3, 0.7], [0.4, 0.8], [0.5, 0.95]];
    let total = 0;
    for (const span of spans) {
      const t0 = performance.now();
      stage.ghost.brush(delay, span);
      await brush.pending('value');
      total += performance.now() - t0;
    }
    stage.ghost.brush(delay, null);
    await brush.pending('value');
    return total / spans.length;
  }

  stage.repeat(async () => {
    const off = await measure(false);
    if (stage.disposed) return;
    const on = await measure(true);
    if (stage.disposed) return;
    readout.textContent = `mean update: pre-aggregation on ${on.toFixed(0)} ms, off ${off.toFixed(0)} ms`;
  }, 2500);
  stage.onDispose(() => {
    coordinator.preaggregator.enabled = true;
  });
  return stage.dispose;
};

export default mount;
