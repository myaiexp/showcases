// frameRows(param): the moving-average width follows a slider
import { avg, frameRows } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'A wider window smooths more and lags more' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('stocks', 'data/stocks.parquet'));

  const width = vg.Param.value(10);
  const frame = vg.Param.array([width, 0]); // [days before, current row]
  const smooth = avg('Close').partitionby('Symbol').orderby('Date').frame(frameRows(frame));

  const plot = vg.plot(
    vg.lineY(vg.from('stocks'), { x: 'Date', y: smooth, stroke: 'Symbol', z: 'Symbol', strokeWidth: 1.5 }),
    vg.yScale('log'),
    vg.yGrid(true),
    vg.yLabel('smoothed Close'),
    vg.width(stage.width),
    vg.height(stage.preview ? 170 : stage.height),
  );
  const readout = stage.readout();
  const show = (v: unknown): void => {
    readout.textContent = `frameRows([${v}, 0])`;
  };
  show(width.value);
  width.addEventListener('value', show);
  stage.onDispose(() => width.removeEventListener('value', show));

  if (stage.preview) {
    stage.show(plot);
    let t = 0;
    stage.every(800, () => width.update([2, 30, 90, 200][t++ % 4]!));
  } else {
    stage.show(vg.vconcat(vg.slider({ label: 'Days before', min: 1, max: 250, step: 1, as: width }), plot));
  }
  return stage.dispose;
};

export default mount;
