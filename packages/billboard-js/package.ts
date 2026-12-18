// billboard.js: SVG and canvas charts on D3 from one options object
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'billboard.js',
  npm: 'billboard.js',
  tagline:
    'Charts from one options object: twenty chart types on D3, with zoom, subcharts, streaming data, themes and a canvas renderer for dense series.',
  about:
    'billboard.js (NAVER’s successor to C3.js) draws a chart from a single bb.generate({...}) call: data as columns, rows or JSON, a chart type per series, and options for axes, grids, regions, legend, tooltip and points. Twenty types share that one model, from line, spline, step and area (with range bands) through bar, scatter, bubble and candlestick to pie, donut, gauge, polar, radar, funnel and treemap, and they combine freely on one axis pair with a second y axis. A chart stays live after it is drawn: load, unload and flow new data, focus or hide series, zoom, drag a subchart brush, select points, and export a PNG. In ESM every chart type and optional API is a resolver you import and call (bar(), zoom(), flow()), so bundles carry only what they use. v4 adds an opt-in canvas renderer for high-density axis charts and Web Worker data parsing, and five plugins add sparklines, table views, label overlap removal, bubble comparison and Stanford diagrams. Every example runs on numbers made in code; nothing is fetched.',
  category: 'Data/Viz',
  homepage: 'https://naver.github.io/billboard.js/',
  docsUrl: 'https://naver.github.io/billboard.js/release/latest/doc/',
  repo: 'https://github.com/naver/billboard.js',
  added: '2026-12-08',
  // The Highlights open on what billboard.js can do in a real dashboard.
  lead: [
    'live-stream',
    'sales-dashboard',
    'stock-explorer',
    'donut-morph',
    'forecast-band',
    'speedometer',
    'canvas-dense-scatter',
    'team-radar',
    'market-treemap',
    'conversion-funnel',
  ],
  // Highlights first, then the docs' order: getting started (README, module imports), the chart
  // types in the README's order, the Options reference (data, axis, grid, legend, tooltip,
  // point, the chart-wide options, interaction), the Chart API, then themes, the v4 canvas
  // renderer, boost, and the plugins.
  sections: [
    'Highlights',
    'Getting Started',
    'Line & Spline',
    'Area',
    'Bar',
    'Scatter & Bubble',
    'Candlestick',
    'Pie & Donut',
    'Gauge',
    'Polar & Radar',
    'Funnel & Treemap',
    'Combination',
    'Data',
    'Axis',
    'Grid & Regions',
    'Legend',
    'Tooltip',
    'Point',
    'Chart Options',
    'Interaction & Selection',
    'Zoom & Subchart',
    'API',
    'Themes',
    'Canvas Rendering',
    'Plugins',
  ],
});
