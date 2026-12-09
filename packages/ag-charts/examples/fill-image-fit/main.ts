// Image Fill Fit: an image painted in code, scaled by fit
import { AgCharts, type AgChartOptions, type AgImageFillFit } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { paintImage } from './image.ts';

const FITS: AgImageFillFit[] = ['contain', 'cover', 'stretch', 'none'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  // The "image" is a data: URL drawn on a canvas, so nothing is loaded from the network.
  const url = paintImage(120, 80);
  const build = (fit: AgImageFillFit): AgChartOptions => ({
    data: [
      { crop: 'Wheat', tonnes: 780 },
      { crop: 'Rice', tonnes: 520 },
      { crop: 'Maize', tonnes: 1150 },
      { crop: 'Barley', tonnes: 150 },
    ],
    series: [
      {
        type: 'bar',
        xKey: 'crop',
        yKey: 'tonnes',
        yName: 'Harvest (kt)',
        fill: { type: 'image', url, fit, backgroundFill: '#223' },
      },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('cover') }));
  const set = (fit: AgImageFillFit) => {
    if (!stage.preview) stage.say(`fill: { type: 'image', fit: '${fit}' }`);
    void chart.update({ ...stage.options, ...build(fit) });
  };
  set('cover');
  stage.select<AgImageFillFit>('fit', { options: FITS.map((value) => ({ value, label: value })), value: 'cover', onChange: set });
  if (stage.preview) stage.every(1400, (i) => set(FITS[(i + 1) % 4]!));
  return stage.dispose;
}
