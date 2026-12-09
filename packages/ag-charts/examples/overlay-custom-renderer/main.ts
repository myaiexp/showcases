// Custom Overlay Renderer: overlays.noData.renderer returns your own markup
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const rows = [
  { sprint: 'S1', points: 21 },
  { sprint: 'S2', points: 27 },
  { sprint: 'S3', points: 24 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const states = ['loading', 'empty', 'data'] as const;
  const options = (state: (typeof states)[number]) => ({
    data: state === 'data' ? rows : [],
    loading: state === 'loading',
    series: [{ type: 'bar' as const, xKey: 'sprint', yKey: 'points', yName: 'Points' }],
    overlays: {
      noData: { renderer: () => '<em style="color:#ffd479">Custom message for <strong>missing data</strong></em>' },
      loading: {
        renderer: () => {
          const wrap = document.createElement('div');
          wrap.style.cssText = 'display:flex;gap:10px;align-items:center;color:#9ad1ff';
          const spinner = document.createElement('div');
          spinner.style.cssText = 'width:22px;height:22px;border-radius:50%;border:4px solid #3b5675;border-top-color:#9ad1ff';
          spinner.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 900, iterations: Infinity });
          wrap.append(spinner, 'Crunching numbers');
          return wrap;
        },
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('loading') }));
  if (stage.preview) stage.every(2400, (i) => void chart.update({ ...stage.options, ...options(states[(i + 1) % 3]!) }));
  return stage.dispose;
}
