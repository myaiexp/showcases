// Mosaic vgplot: linked, database-backed interactive plots and dashboards
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Mosaic vgplot',
  npm: '@uwdata/vgplot',
  tagline:
    'A grammar of interactive graphics whose marks are database clients: every bar, line and brush is a SQL query run in DuckDB.',
  about:
    'Mosaic links plots, inputs and tables through params and selections, and pushes the data work (binning, aggregation, density estimation, filtering) into DuckDB, here running in the page as WebAssembly. vgplot is its plotting grammar: marks in the style of Observable Plot, each issuing its own queries, plus interactors that turn brushes and clicks into SQL predicates. Every example runs on vgplot 0.35.0 with the datasets the official docs use, bundled with the page, and calls the API on a coordinator of its own. The docs’ example gallery is off limits here, so these examples are built from the guide and API reference pages alone.',
  category: 'Data/Viz',
  homepage: 'https://idl.uw.edu/mosaic/',
  docsUrl: 'https://idl.uw.edu/mosaic/vgplot/',
  repo: 'https://github.com/uwdata/mosaic',
  added: '2026-11-28',
  lead: [
    'crossfilter-flights',
    'normalized-stocks',
    'weather-dashboard',
    'flight-density',
    'athletes-explorer',
    'earthquake-globe',
    'wnba-shot-chart',
    'random-walk-density',
    'overview-detail',
    'penguin-regression',
    'wind-field',
  ],
  // The guide's order (docs/.vitepress/config.js): Core, SQL, Inputs, vgplot (plots and
  // attributes, marks, interactors, legends, layout), then the declarative spec.
  sections: [
    'Highlights',
    'Core: Params',
    'Core: Selections',
    'Core: Coordinator & clients',
    'SQL: Queries',
    'SQL: Aggregates',
    'SQL: Window functions',
    'SQL: Expressions & operators',
    'SQL: Dates & data loading',
    'Inputs',
    'Plots & attributes',
    'Marks',
    'Density marks',
    'Interactors',
    'Legends',
    'Layout',
    'Spec',
  ],
});
