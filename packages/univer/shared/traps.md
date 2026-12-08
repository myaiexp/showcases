# univer traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to.

- **Only the Apache presets (1.6.3).** The docs describe Pro features beside the free ones.
  Anything from `@univerjs-pro/*` (charts, pivot tables, sparklines, shapes, slicers,
  outlines, print, import/export, collaboration, edit history, Slides, Boards, Bases, PDFs)
  needs a commercial licence and stays out. `@univerjs/preset-sheets-advanced` and
  `preset-docs-advanced` are Pro too, despite the `@univerjs` scope in the reference.
- **Dark mode is page-wide (1.6.3).** `darkMode` toggles the class `univer-dark` on
  `<html>`, so one instance created with `darkMode: false` turns every other card light.
  Every in-page example passes `darkMode: true`. `toggleDarkMode`, light mode and the
  `theme` option run with `{ frame: true }` (shared/example.ts).
- **The theme is page-wide (1.6.3).** Each instance writes its theme as CSS variables on
  `:root` in `<style id="univer-theme-css-variables">`, replacing the previous one. A
  custom `theme`, `setTheme` or `registerTheme` + `setTheme` needs `{ frame: true }`.
- **The stylesheets reset every scrollbar on the page (1.6.3).** The core CSS carries
  `* { scrollbar-color: initial; scrollbar-width: initial }`. shared/setup.ts injects all
  preset stylesheets once without that rule, so examples import no Univer CSS themselves.
- **New sheets are 1000 rows by 20 columns.** A range past column T throws "Range is out
  of bounds". Call `setColumnCount`/`setRowCount` (or give `columnCount`/`rowCount` in the
  sheet snapshot) before writing a wide grid.
- **UI calls wait for Rendered.** Header sizes, scrolling, popups and some selection calls
  do nothing right after `createWorkbook` (guides/sheets/features/core/range-selection,
  "Wait for the Rendered or Steady stage"). `await stage.rendered(univerAPI)` first.
- **Enums, not the docs' string literals (1.6.3).** The docs write
  `{ type: 'num', value: 0 }` for conditional-format values; the types want
  `CFValueType.num` (exported by the conditional-formatting preset).
- **Autofocus scrolls the page.** Without `disableAutoFocus: true` an editor focuses
  itself on mount, which scrolls the gallery to the card. Every preset config passes it.
- **Cards and the grid's chrome.** In a 200px card the toolbar, formula bar and footer
  leave no room: preset configs pass `header: !stage.preview` and
  `footer: stage.preview ? false : undefined`. `setRowHeaderWidth(0)` still leaves a narrow
  row header with squeezed numbers; `setColumnHeaderHeight(0)` hides the column header.
- **Popups mount on `document.body` (1.6.3).** Menus, dropdowns and tooltips are portals
  on the page body, not inside the pane; they go when the instance is disposed.
- **Memory in `pnpm dev`.** Unbundled, one Univer card costs caxi's Chrome 600–900 MB, and
  caxi kills it at 1.2 GB. Check cards with `pnpm cards:snapshot … --keep 1` or
  `/dev/cards.html?pkg=univer&slugs=…&keep=1`, a few slugs at a time.
- **First import of a new preset re-bundles (dev).** Vite's optimizer bundles the
  `@univerjs/*` graph again (about 100 s) the first time a running dev server meets a
  preset it had not seen, then reloads the page. Restart `pnpm dev` after adding examples
  that import a new preset, or wait for "dependencies optimized" in its log.
