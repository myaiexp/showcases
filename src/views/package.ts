// Package view: the package's showcases first, then its reference examples by docs section

import { ALL_SECTIONS, type ExampleFilter, filterExamples } from '../example-filter.ts';
import { PreviewHost } from '../preview/host.ts';
import { type ExampleEntry, type PackageEntry, loadComparisons, loadExamples } from '../registry.ts';
import { formatRoute } from '../router.ts';
import type { ComparisonDef } from '../types.ts';
import { creditLine } from '../ui/credit.ts';
import { h } from '../ui/dom.ts';
import { exampleCard } from './example-card.ts';
import { notFound } from './not-found.ts';
import { packageToolbar } from './package-toolbar.ts';

/** Cards added per batch as the reader nears the bottom, so a huge package starts fast. */
const BATCH = 24;

/** Each package's search and section, kept for the visit so Back restores them. */
const filters = new Map<string, ExampleFilter>();

export function renderPackage(root: HTMLElement, pkg: PackageEntry | undefined): () => void {
  if (!pkg) return notFound(root, 'No such package.');
  const host = new PreviewHost();
  const showcases = h('section', { class: 'sc-showcases' }, h('p', { class: 'dim' }, 'Loading showcases…'));
  const tools = h('div', {});
  const body = h('div', { class: 'sc-sections' });
  root.replaceChildren(
    h('a', { class: 'sc-back', href: formatRoute({ view: 'home' }) }, '← All packages'),
    h(
      'header',
      { class: 'sc-page-head' },
      h('h1', {}, pkg.name),
      h('p', { class: 'dim' }, pkg.tagline),
      pkg.about ? h('p', { class: 'sc-about' }, pkg.about) : null,
      h(
        'p',
        { class: 'sc-links' },
        h('a', { href: pkg.docsUrl, target: '_blank', rel: 'noopener' }, 'Docs'),
        h('a', { href: pkg.repo, target: '_blank', rel: 'noopener' }, 'Source'),
        h('code', {}, pkg.install ?? `npm i ${pkg.npm ?? ''}`),
      ),
      pkg.credit ? creditLine(pkg.credit) : null,
    ),
    showcases,
    h(
      'section',
      { class: 'sc-reference' },
      h('h2', { class: 'sc-tier-head' }, 'Reference'),
      h('p', { class: 'dim' }, 'One docs feature per card, ported from the official documentation.'),
      tools,
      body,
    ),
  );

  let stopped = false;
  let sentinelObserver: IntersectionObserver | undefined;
  loadExamples(pkg)
    .then((all) => {
      if (stopped) return;
      showcases.replaceChildren(...showcaseGrid(all.filter((e) => e.kind === 'showcase'), host));
      const examples = all.filter((e) => e.kind === 'reference');
      if (examples.length === 0) {
        body.replaceChildren(h('p', { class: 'dim' }, 'No reference examples yet.'));
        return;
      }
      const filter = filters.get(pkg.slug) ?? { query: '', section: ALL_SECTIONS };
      filters.set(pkg.slug, filter);
      // Search pays off only past one batch of cards; smaller galleries read at a glance.
      const toolbar = examples.length > BATCH ? packageToolbar(examples, pkg.sections, filter, () => draw()) : null;
      if (toolbar) tools.replaceChildren(toolbar.el);
      const draw = (): void => {
        sentinelObserver?.disconnect();
        host.clear(body);
        body.replaceChildren();
        const shown = toolbar ? filterExamples(examples, filter) : examples;
        toolbar?.setCount(shown.length);
        if (shown.length === 0) {
          sentinelObserver = undefined;
          body.append(h('p', { class: 'dim' }, 'No examples match.'));
          return;
        }
        sentinelObserver = renderInBatches(body, shown, host);
      };
      draw();
      // Comparisons are extra: a failure here is logged, never shown over the gallery.
      loadComparisons(pkg.slug)
        .then((list) => {
          if (!stopped && list.length > 0) root.append(community(list));
        })
        .catch((err: unknown) => console.error('Could not load comparisons', err));
    })
    .catch((err: unknown) => {
      console.error(err);
      showcases.replaceChildren();
      body.replaceChildren(h('p', { class: 'sc-example-error' }, 'Could not load examples.'));
    });

  return () => {
    stopped = true;
    sentinelObserver?.disconnect();
    host.dispose();
  };
}

/** The package's primary content: every showcase as a wide card, all at once (there are few). */
function showcaseGrid(list: ExampleEntry[], host: PreviewHost): HTMLElement[] {
  const head = h('h2', { class: 'sc-tier-head' }, 'Showcases');
  if (list.length === 0) return [head, h('p', { class: 'dim' }, 'No showcases yet.')];
  return [head, h('div', { class: 'card-grid sc-showcase-grid' }, ...list.map((ex) => exampleCard(ex, host)))];
}

function renderInBatches(
  body: HTMLElement,
  examples: ExampleEntry[],
  host: PreviewHost,
): IntersectionObserver {
  const grids = new Map<string, HTMLElement>();
  const sentinel = h('div', { class: 'sc-sentinel' });
  let next = 0;

  const addBatch = (): void => {
    for (const ex of examples.slice(next, next + BATCH)) {
      let grid = grids.get(ex.section);
      if (!grid) {
        grid = h('div', { class: 'card-grid sc-example-grid' });
        grids.set(ex.section, grid);
        body.insertBefore(h('section', {}, h('h2', { class: 'sc-h2' }, ex.section), grid), sentinel);
      }
      grid.append(exampleCard(ex, host));
    }
    next += BATCH;
    if (next >= examples.length) {
      observer.disconnect();
      return;
    }
    // An observer only fires on a change of intersection: if the sentinel is still in
    // range after this batch, re-observing makes it report again so loading continues.
    observer.unobserve(sentinel);
    observer.observe(sentinel);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) addBatch();
    },
    { rootMargin: '600px 0px' },
  );
  body.append(sentinel);
  addBatch();
  return observer;
}

/** Community examples set beside ours (comparison phase). Links only; nothing embedded. */
function community(list: ComparisonDef[]): HTMLElement {
  return h(
    'section',
    { class: 'sc-community' },
    h('h2', { class: 'sc-h2' }, 'Community examples'),
    h(
      'ul',
      { class: 'sc-community-list' },
      ...list.map((c) =>
        h(
          'li',
          {},
          h('a', { href: c.sourceUrl, target: '_blank', rel: 'noopener' }, c.title),
          ` by ${c.author}. `,
          h('span', { class: 'dim' }, c.notes),
        ),
      ),
    ),
  );
}
