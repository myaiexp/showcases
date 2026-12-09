// Downloading a Chart Image: download() saves the chart as a PNG or JPEG
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 8 }, (_, i) => ({ week: `W${i + 1}`, visits: Math.round(120 + 60 * Math.sin(i / 1.5) + i * 12) }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Weekly visits' },
      data,
      legend: { enabled: false },
      series: [{ type: 'bar', xKey: 'week', yKey: 'visits', yName: 'Visits' }],
    }),
  );
  // download() saves a file, so it only runs from a button in the full view.
  stage.button('Download PNG', { onClick: () => void chart.download({ fileName: 'weekly-visits' }) });
  stage.button('Download 1600 x 900 JPEG', {
    onClick: () => void chart.download({ fileName: 'weekly-visits-large', width: 1600, height: 900, fileFormat: 'image/jpeg' }),
  });
  if (stage.preview) {
    // Cards never download: show the image getImageDataURL produces instead.
    const img = document.createElement('img');
    img.alt = 'snapshot';
    img.style.cssText = 'position:absolute;right:6px;bottom:6px;width:110px;border:2px solid #7be08f;border-radius:4px;z-index:40';
    stage.root.parentElement?.append(img);
    stage.after(600, async () => {
      img.src = await chart.getImageDataURL({ width: 440, height: 300 });
    });
  }
  return stage.dispose;
}
