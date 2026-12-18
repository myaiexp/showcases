// Univer: spreadsheet and document editors on canvas, with a formula engine, in the page
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Univer',
  npm: '@univerjs/presets',
  tagline:
    'An Apache-licensed office SDK that runs in the page: a canvas spreadsheet with an Excel-compatible formula engine, and a document editor, both driven from code through the Facade API.',
  about:
    'createUniver({ presets }) assembles an editor from plugin presets and returns univerAPI, the Facade API: create workbooks and documents from snapshots, read and write ranges, styles, formulas and number formats, protect ranges, listen to commands and events, and add filter, sort, data validation, conditional formatting, hyperlinks, find and replace, floating images, comments, notes, tables, a watermark and crosshair highlighting. Every example in this gallery is built from the Univer 1.6 docs (the docs.univer.ai guides and API reference) and the published @univerjs packages, with only the Apache-2.0 presets: the Pro features those docs also describe (charts, pivot tables, sparklines, shapes, printing, import and export, collaboration, Slides, Boards, Bases and PDFs) need a commercial licence and are left out.',
  category: 'Data/Viz',
  homepage: 'https://univer.ai',
  docsUrl: 'https://docs.univer.ai/guides/sheets',
  repo: 'https://github.com/dream-num/univer',
  added: '2026-12-08',
  // The gallery opens on what the SDK does at full stretch.
  lead: [
    'live-portfolio',
    'formula-game-of-life',
    'formula-plasma',
    'project-tracker',
    'mortgage-what-if',
    'invoice',
    'typed-report',
  ],
  // Highlights first, then the docs' own order: getting started, the data model, the Sheets
  // core features (general API, workbooks and sheets, permissions, formulas, number formats,
  // rows and columns, ranges and selection, freeze, styles, rich text, defined names), the
  // Sheets feature plugins, the Sheets UI, then Univer Docs and the shared theme pages.
  sections: [
    'Highlights',
    'Getting started',
    'Data model',
    'Commands and events',
    'Workbooks and sheets',
    'Permissions',
    'Formulas',
    'Number formats',
    'Rows and columns',
    'Ranges and cells',
    'Freeze and gridlines',
    'Styles and rich text',
    'Defined names',
    'Filter',
    'Sort',
    'Data validation',
    'Conditional formatting',
    'Hyperlinks',
    'Find and replace',
    'Images',
    'Comments and notes',
    'Tables',
    'Watermark and crosshair',
    'Sheets UI',
    'Docs',
    'Docs features',
    'Themes',
  ],
});
