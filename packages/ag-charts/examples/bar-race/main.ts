// City Population Race: horizontal bars re-sorted and redrawn with update() every tick
import { AgCharts, type AgCartesianChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Made-up cities: a 1950 population, the size each levels off at (millions) and a growth rate.
const CITIES = [
  { city: 'Port Aldern', start: 8.2, cap: 11, growth: 0.03, colour: '#5c9ded' },
  { city: 'Kesh', start: 2.1, cap: 19, growth: 0.06, colour: '#ffb74d' },
  { city: 'Velmora', start: 5.6, cap: 14, growth: 0.04, colour: '#81c784' },
  { city: 'Ostrava Bay', start: 1.2, cap: 26, growth: 0.07, colour: '#f06292' },
  { city: 'Lune', start: 6.8, cap: 9, growth: 0.05, colour: '#4dd0e1' },
  { city: 'Tamsin', start: 3.3, cap: 16, growth: 0.045, colour: '#ba68c8' },
  { city: 'Harrowgate', start: 4.4, cap: 8, growth: 0.04, colour: '#ffd54f' },
  { city: 'Ishkar', start: 0.9, cap: 23, growth: 0.085, colour: '#e57373' },
];
const COLOUR = Object.fromEntries(CITIES.map((c) => [c.city, c.colour]));

/** Every city's population in `year` (logistic growth towards its cap), largest first. */
const ranking = (year: number) =>
  CITIES.map(({ city, start, cap, growth }) => ({
    city,
    population: Math.round((cap / (1 + ((cap - start) / start) * Math.exp(-growth * (year - 1950)))) * 10) / 10,
  })).sort((a, b) => b.population - a.population);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 480, hint: 'Each tick sorts the cities and calls update() with the new order.' });

  const options = (year: number): AgCartesianChartOptions => ({
    title: { text: `Largest cities, ${year}` },
    data: ranking(year),
    series: [
      {
        type: 'bar',
        direction: 'horizontal',
        xKey: 'city',
        yKey: 'population',
        yName: 'Population',
        cornerRadius: 4,
        // Colour follows the city, not the bar's position, so a city keeps its colour as it moves.
        itemStyler: ({ datum }) => ({ fill: COLOUR[datum.city] }),
        label: { enabled: true, placement: 'outside-end', formatter: ({ value }) => `${value.toFixed(1)}M` },
      },
    ],
    axes: {
      // Categories run top to bottom in data order on the vertical axis.
      y: { type: 'category', position: 'left' },
      x: { type: 'number', position: 'bottom', min: 0, max: 30, label: { formatter: ({ value }) => `${value}M` } },
    },
    legend: { enabled: false },
  });

  let year = 1950;
  let playing = true;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(year) }));
  stage.every(400, () => {
    if (!playing) return;
    year = year >= 2050 ? 1950 : year + 2;
    void chart.update({ ...stage.options, ...options(year) });
  });
  stage.toggle('Playing', { checked: playing, onChange: (v) => (playing = v) });

  return stage.dispose;
}
