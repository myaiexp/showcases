// Package page toolbar: example search, section picker and a match count

import { ALL_SECTIONS, type ExampleFilter, usedSections } from '../example-filter.ts';
import type { ExampleEntry } from '../registry.ts';
import { h } from '../ui/dom.ts';

export interface PackageToolbar {
  el: HTMLElement;
  /** Shows how many examples the current filter keeps. */
  setCount(shown: number): void;
}

/** Builds the toolbar; `filter` is edited in place and `onChange` fires after each edit. */
export function packageToolbar(
  examples: readonly ExampleEntry[],
  sectionOrder: readonly string[],
  filter: ExampleFilter,
  onChange: () => void,
): PackageToolbar {
  const search = h('input', {
    class: 'input',
    type: 'search',
    placeholder: 'Search titles, summaries and API names',
    'aria-label': 'Search examples',
  });
  search.value = filter.query;
  const sections = usedSections(examples, sectionOrder);
  // A remembered section can vanish only if the package changed; fall back to all.
  if (!sections.includes(filter.section)) filter.section = ALL_SECTIONS;
  const select = h('select', { class: 'select', 'aria-label': 'Section' });
  for (const s of sections) select.append(h('option', { value: s }, s));
  select.value = filter.section;
  const count = h('p', { class: 'dim sc-count', role: 'status' });

  search.addEventListener('input', () => {
    filter.query = search.value;
    onChange();
  });
  select.addEventListener('change', () => {
    filter.section = select.value;
    onChange();
  });

  return {
    el: h('div', { class: 'sc-example-tools' }, h('div', { class: 'sc-toolbar' }, search, select), count),
    setCount: (shown) => {
      count.textContent =
        shown === examples.length ? `${shown} reference examples` : `${shown} of ${examples.length} reference examples`;
    },
  };
}
