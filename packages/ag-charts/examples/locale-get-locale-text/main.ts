// getLocaleText Callback: look translations up in your own dictionary
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const DICTIONARIES: Record<string, Record<string, string>> = {
  fr: { overlayNoData: 'Aucune donnée à afficher', overlayLoadingData: 'Chargement des données...' },
  de: { overlayNoData: 'Keine Daten vorhanden', overlayLoadingData: 'Daten werden geladen ...' },
  en: {},
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The chart has no data on purpose: pick a language for the overlay.' });
  const options = (lang: string) => ({
    title: { text: `language: ${lang}` },
    data: [],
    series: [{ type: 'line' as const, xKey: 'day', yKey: 'sessions' }],
    locale: {
      getLocaleText: ({ key }: { key: string }) => DICTIONARIES[lang]?.[key],
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('fr') }));
  stage.select('Language', {
    options: [
      { value: 'fr', label: 'Français' },
      { value: 'de', label: 'Deutsch' },
      { value: 'en', label: 'English' },
    ],
    value: 'fr',
    onChange: (lang) => void chart.update({ ...stage.options, ...options(lang) }),
  });
  if (stage.preview) {
    stage.every(1800, (i) => void chart.update({ ...stage.options, ...options(['fr', 'de', 'en'][i % 3]!) }));
  }
  return stage.dispose;
}
