// Translated Loading and Hidden Series: overlay messages in German
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import { AG_CHARTS_LOCALE_EN_US } from 'ag-charts-community';

const data = [
  { monat: 'Jan', umsatz: 42 },
  { monat: 'Feb', umsatz: 55 },
  { monat: 'Mär', umsatz: 61 },
  { monat: 'Apr', umsatz: 48 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const states = ['loading', 'hidden', 'chart'] as const;
  const options = (state: (typeof states)[number]) => ({
    data,
    loading: state === 'loading',
    series: [{ type: 'bar' as const, xKey: 'monat', yKey: 'umsatz', yName: 'Umsatz', visible: state !== 'hidden' }],
    locale: {
      localeText: {
        ...AG_CHARTS_LOCALE_EN_US,
        overlayLoadingData: 'Daten werden geladen ...',
        overlayNoVisibleSeries: 'Keine Serie sichtbar',
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('loading') }));
  stage.say('loading');
  const show = (i: number) => {
    const state = states[i % 3]!;
    stage.say(state);
    void chart.update({ ...stage.options, ...options(state) });
  };
  stage.button('Next state', { onClick: (() => { let n = 0; return () => show(++n); })() });
  if (stage.preview) stage.every(2200, (i) => show(i + 1));
  return stage.dispose;
}
