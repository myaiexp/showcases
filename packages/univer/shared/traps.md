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
- **Dark mode inverts cell colours (1.6.3).** With `darkMode: true` the canvas draws cell
  backgrounds and font colours with their lightness flipped: `setBackground('#1f2937')`
  shows as a pale grey, `'#dbeafe'` as a deep blue. Hue survives. Pick the colour the
  cell should have in light mode. Conditional-format colours and data bars go through the
  same mapping.
- **A blocked edit opens a page-wide alert (1.6.3).** A write refused by worksheet or range
  protection, or by viewer mode, pops a modal ("The range is protected…") on
  `document.body` that covers the whole gallery. Permission examples check `canEdit()`
  and skip the write instead of attempting it.
- **Types over the docs (1.6.3).** `splitTextToColumns` takes two arguments (no custom
  delimiter); `FRange.autoFill` wants the `AUTO_FILL_APPLY_TYPE` enum (from
  `@univerjs/preset-sheets-core`), not `'SERIES'`/`'COPY'`; `highlight`'s primary cell needs
  `isMerged` and `isMergedMainCell`; `showMessage` wants the `MessageType` enum;
  `openDialog` has no `destroyOnClose`.
- **Defined names can't shadow functions (1.6.3).** `Rate` throws "The name conflicts with the
  function name". `addFonts` throws for a font that is already registered.
- **React components without React types.** The repo has no `@types/react`; UI examples
  build components with `univerAPI.getComponentManager().reactUtils.createElement`.
- **Menu `appendTo` returns nothing (1.6.3)**, so custom menus can't be `stage.own`ed; they go
  with the instance.
- **Iterative calculation off still converges (1.6.3).** A two-cell loop showed a converged
  value (about 10.67) rather than the cached or zero value the formula guide describes.
- **Types over the docs, plugins (1.6.3).** Data validation's `setOptions` has no
  `allowBlank` (use `builder.setAllowBlank(true)`); `CustomFilterOperator` exists at run time
  but its `.d.ts` is empty, so pass its string values (`'greaterThan'`…); `ITableInfo` has
  `meta`, no `tableStyleId`; `ICellHyperLink` has `url` and `label`, no `payload`;
  `replaceAllWithAsync` returns a count and `createTextFinderAsync` can return null.
- **Comment Facades are separate imports.** No preset loads them: Docs comments need
  `import '@univerjs/thread-comment/facade'` and `'@univerjs/docs-thread-comment/facade'`
  (both direct dependencies), or `createCommentAsync` is undefined at run time.
- **A cancelled Before event throws (1.6.3).** `setColumnFilterCriteria` throws
  "SetSheetsFilterCriteriaCommand canceled." when a `SheetBeforeRangeFilter` listener sets
  `params.cancel`; wrap the call.
- **`@univerjs/watermark` has no locale.** `@univerjs/watermark/locale/en-US` type-checks but
  does not resolve in Vite; register the plugin without one.
- **Theme colours are hex.** The theme parser rejects space-separated `hsl(270 70% 48%)`
  ("illegal hsl color") and the React tree crashes; inside a frame that leaves the card blank
  with no error status, so framed examples need a look, not just an OK.
- **Docs TOC needs a settled selection (1.6.3).** `InsertTableOfContentsCommand` does nothing
  right after `setSelection(0, 0)`; wait about 300 ms first.
- **Pro Docs blocks.** Lists, tables, callouts, code, quotes, columns, footnotes, LaTeX,
  shapes and content controls in Docs, and Embed, are `@univerjs-pro`.
- **Framed examples in `pnpm dev`.** Each frame evaluates its own copy of Univer: a cards
  page with three or four framed slugs can outlast the page-load timeout, and right after an
  HMR reload a framed full view can stay empty until a real reload. Check frames one or two
  at a time.
- **Crosshair colours are theme tokens (1.6.3).** `SetCrosshairHighlightColorOperation`
  takes `{ value: 'highlight.background.<1-16>' }`; an rgba string throws "Theme token … is
  required".
- **`stage.wait` inside library callbacks.** It rejects STOPPED on dispose, which surfaces as an
  unhandled rejection when the caller is Univer (an async formula function). Use
  `new Promise((r) => stage.after(ms, r))` there.
- **Month names default to Chinese (1.6.3).** With `locale: EN_US`, `mmm`/`dddd` number
  formats still print `12月`; call `workbook.setNumfmtLocal('en')` after `createWorkbook`
  (guides/sheets/features/core/numfmt, "Set the locale for number formatting").
