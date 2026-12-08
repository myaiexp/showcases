// Injects Univer's stylesheets once per window, minus the page-wide scrollbar reset
//
// The docs import each preset's `lib/index.css`. Every one of them starts with a Tailwind
// preamble, and the two big ones (sheets-core, docs-core) also carry
// `* { scrollbar-color: initial; scrollbar-width: initial }`, which would undo base.css's
// thin scrollbars on the whole gallery page. So the gallery imports them as text, drops
// that one rule and injects the rest. Everything else in them is scoped to `univer-*`
// classes.
import sheetsCore from '@univerjs/preset-sheets-core/lib/index.css?inline';
import docsCore from '@univerjs/preset-docs-core/lib/index.css?inline';
import sheetsFilter from '@univerjs/preset-sheets-filter/lib/index.css?inline';
import sheetsSort from '@univerjs/preset-sheets-sort/lib/index.css?inline';
import sheetsCf from '@univerjs/preset-sheets-conditional-formatting/lib/index.css?inline';
import sheetsDv from '@univerjs/preset-sheets-data-validation/lib/index.css?inline';
import sheetsLink from '@univerjs/preset-sheets-hyper-link/lib/index.css?inline';
import sheetsFind from '@univerjs/preset-sheets-find-replace/lib/index.css?inline';
import sheetsDrawing from '@univerjs/preset-sheets-drawing/lib/index.css?inline';
import sheetsComment from '@univerjs/preset-sheets-thread-comment/lib/index.css?inline';
import sheetsNote from '@univerjs/preset-sheets-note/lib/index.css?inline';
import sheetsTable from '@univerjs/preset-sheets-table/lib/index.css?inline';
import docsDrawing from '@univerjs/preset-docs-drawing/lib/index.css?inline';
import docsLink from '@univerjs/preset-docs-hyper-link/lib/index.css?inline';
import docsComment from '@univerjs/preset-docs-thread-comment/lib/index.css?inline';
import docsToc from '@univerjs/docs-toc-ui/lib/index.css?inline';
import crosshair from '@univerjs/sheets-crosshair-highlight/lib/index.css?inline';

const SHEETS = [
  sheetsCore,
  docsCore,
  sheetsFilter,
  sheetsSort,
  sheetsCf,
  sheetsDv,
  sheetsLink,
  sheetsFind,
  sheetsDrawing,
  sheetsComment,
  sheetsNote,
  sheetsTable,
  docsDrawing,
  docsLink,
  docsComment,
  docsToc,
  crosshair,
];

/** The page-wide scrollbar reset at the top of the core stylesheets. */
const SCROLLBAR_RESET = /\*\s*\{\s*scrollbar-color:\s*initial;\s*scrollbar-width:\s*initial;?\s*\}/g;

const ID = 'showcases-univer-css';

/** Injects the stylesheets into `doc` once (the gallery page, or an example's iframe). */
export function injectUniverCss(doc: Document = document): void {
  if (doc.getElementById(ID)) return;
  const style = doc.createElement('style');
  style.id = ID;
  style.textContent = SHEETS.map((css) => css.replace(SCROLLBAR_RESET, '')).join('\n');
  doc.head.append(style);
}

injectUniverCss();
