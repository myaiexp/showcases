// Typed Datum Generic: AgChartOptions<TDatum> checks keys and types the styler
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Country {
  country: string;
  gdp: number;
  region: 'AMER' | 'APAC' | 'EMEA';
}

const options: AgChartOptions<Country> = {
  data: [
    { region: 'AMER', country: 'Brazil', gdp: 2200 },
    { region: 'AMER', country: 'Canada', gdp: 2000 },
    { region: 'AMER', country: 'United States', gdp: 25000 },
    { region: 'APAC', country: 'China', gdp: 17000 },
    { region: 'APAC', country: 'India', gdp: 3400 },
    { region: 'APAC', country: 'Japan', gdp: 5000 },
    { region: 'EMEA', country: 'France', gdp: 3000 },
    { region: 'EMEA', country: 'Germany', gdp: 4000 },
    { region: 'EMEA', country: 'United Kingdom', gdp: 3200 },
  ],
  legend: { enabled: false },
  series: [
    {
      type: 'bar',
      xKey: 'country', // only keys of Country are accepted here
      yKey: 'gdp',
      yName: 'GDP (bn)',
      itemStyler: ({ datum }) => {
        // datum is a Country, so datum.region is the union 'AMER' | 'APAC' | 'EMEA'.
        switch (datum.region) {
          case 'AMER':
            return { fill: '#ff6b6b' };
          case 'APAC':
            return { fill: '#5aa9ff' };
          case 'EMEA':
            return { fill: '#7be08f' };
        }
      },
    },
  ],
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Red is AMER, blue APAC, green EMEA.' });
  stage.own(AgCharts.create({ ...stage.options, ...options, title: { text: 'GDP by country and region' } }));
  return stage.dispose;
}
