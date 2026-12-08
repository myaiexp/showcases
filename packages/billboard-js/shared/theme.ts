// billboard.js theme stylesheets, injected once per document, scoped by attribute
//
// The docs import a theme as a plain stylesheet (`import "billboard.js/dist/theme/dark.css"`).
// In the gallery page that would be global, and the theme files carry unprefixed selectors
// (`.selection`, `.tick._active_ text`) that would restyle other galleries' D3 brushes and axes.
// So each file is read as text and wrapped in `[data-bb-theme='<name>'] { … }`, and the stage
// puts that attribute on its own wrapper.
import base from 'billboard.js/dist/billboard.css?raw';
import dark from 'billboard.js/dist/theme/dark.css?raw';
import datalab from 'billboard.js/dist/theme/datalab.css?raw';
import graph from 'billboard.js/dist/theme/graph.css?raw';
import insight from 'billboard.js/dist/theme/insight.css?raw';
import modern from 'billboard.js/dist/theme/modern.css?raw';

/** `default` is billboard.css, the light base style; the rest are the files in dist/theme. */
export const THEMES = { default: base, dark, datalab, graph, insight, modern } as const;
export type ThemeName = keyof typeof THEMES;

const injected = new WeakMap<Document, Set<ThemeName>>();

/** Adds the scoped stylesheet for `name` to `doc` unless it is already there. */
export function injectTheme(doc: Document, name: ThemeName): void {
  let done = injected.get(doc);
  if (!done) injected.set(doc, (done = new Set()));
  if (done.has(name)) return;
  done.add(name);
  const style = doc.createElement('style');
  style.dataset['bbTheme'] = name;
  // @charset is only valid as a file's first bytes, never inside a rule.
  style.textContent = `[data-bb-theme='${name}'] {\n${THEMES[name].replace(/@charset[^;]*;/g, '')}\n}`;
  doc.head.append(style);
}
