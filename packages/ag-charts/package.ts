// AG Charts Community: canvas charts from one options object, MIT core of AG Charts
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'AG Charts Community',
  npm: 'ag-charts-community',
  tagline:
    'Canvas charts from one options object: bar, line, area, scatter, bubble, pie and donut series with full control of axes, legends, tooltips, labels and themes.',
  about: [
    'AG Charts draws a chart from a single AgCharts.create({...}) call: an array of data records, a list of series that name the keys they plot, and options for axes, legend, tooltip, labels, markers and theme.',
    'The MIT-licensed Community package covers the Cartesian and polar basics: grouped, stacked and normalised bars, lines with interpolation and segment styles, stacked and normalised areas, scatter and bubble series, pie and donut charts, and any combination of them on primary and secondary axes.',
    'Number, log, category, grouped-category, time and unit-time axes take intervals, domains, label formats and cross lines. Formatters, stylers and itemStyler callbacks restyle any datum, fills take gradients, patterns and images, and themes (ten stock themes plus custom ones built from params, palettes and overrides) restyle everything at once.',
    'A chart stays live after it is drawn: update and updateDelta replace options, transactions add, update and remove records, and events report clicks, hovers and legend toggles.',
    'This gallery shows the Community package only: Enterprise features such as zoom, animation, navigator, maps and financial charts watermark without a licence, so they stay out. Every example runs on numbers made in code; nothing is fetched.',
  ].join(' '),
  category: 'Data/Viz',
  homepage: 'https://www.ag-grid.com/charts/',
  docsUrl: 'https://www.ag-grid.com/charts/javascript/quick-start/',
  repo: 'https://github.com/ag-grid/ag-charts',
  added: '2026-12-09',
  // The Highlights open on what AG Charts Community can do with live data and real layouts.
  lead: [
    'live-telemetry',
    'revenue-dashboard',
    'world-bubbles',
    'bar-race',
    'population-pyramid',
    'portfolio-donuts',
    'temperature-anomaly',
    'energy-mix',
    'best-and-worst-months',
    'scatter-clusters',
    'theme-carousel',
  ],
  // Highlights first, then the docs' navigation order: getting started, the Core Features
  // chapters (data, axes, data elements, interactivity, layout and styling), the Community
  // series pages, then the API menu (chart API, events, download, state, context).
  sections: [
    'Highlights',
    'Getting Started',
    'Data',
    'Axes',
    'Data Elements',
    'Interactivity',
    'Layout & Styling',
    'Themes',
    'Bar',
    'Line',
    'Area',
    'Scatter & Bubble',
    'Pie & Donut',
    'Combination',
    'Chart API',
    'Events',
  ],
});
