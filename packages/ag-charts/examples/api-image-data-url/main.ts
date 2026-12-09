// Chart Image Data URL: getImageDataURL() draws a live snapshot into an img
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const rand = seeded(9);
const makeData = () => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => ({ day, orders: Math.round(20 + rand() * 60) }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (data: ReturnType<typeof makeData>) => ({
    title: { text: 'Orders per day' },
    data,
    legend: { enabled: false },
    series: [{ type: 'bar' as const, xKey: 'day', yKey: 'orders', yName: 'Orders' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(makeData()) }));
  const img = document.createElement('img');
  img.alt = 'chart snapshot';
  img.style.cssText = stage.preview
    ? 'position:absolute;right:6px;bottom:6px;width:120px;border:2px solid #7be08f;border-radius:4px;z-index:40'
    : 'width:300px;max-width:100%;border:2px solid #7be08f;border-radius:6px';
  (stage.bar ?? stage.root.parentElement)?.after(img);
  const snap = async () => {
    img.src = await chart.getImageDataURL({ width: 480, height: 300, fileFormat: 'image/png' });
  };
  stage.button('Snapshot', { onClick: () => void snap() });
  stage.button('New data', { onClick: () => void chart.update({ ...stage.options, ...options(makeData()) }) });
  if (stage.preview) stage.every(1600, async () => {
    await chart.update({ ...stage.options, ...options(makeData()) });
    await snap();
  });
  return () => {
    img.remove();
    stage.dispose();
  };
}
