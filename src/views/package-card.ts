// Home-page package card; packages with showcases get a featured card

import { type PackageEntry, loadShowcaseTitles } from '../registry.ts';
import { formatRoute } from '../router.ts';
import { h } from '../ui/dom.ts';

/**
 * Titles per package once loaded, so redrawing the grid (every search keystroke) renders
 * them at once instead of flashing the placeholder.
 */
const titleCache = new Map<string, Promise<string[]>>();
const loadedTitles = new Map<string, string[]>();

export function packageCard(p: PackageEntry): HTMLElement {
  const featured = p.showcaseCount > 0;
  return h(
    'a',
    {
      class: featured ? 'sc-card sc-package-card sc-package-card-featured' : 'sc-card sc-package-card',
      href: formatRoute({ view: 'package', pkg: p.slug }),
    },
    h(
      'div',
      { class: 'sc-card-head' },
      h('div', { class: 'sc-card-title' }, p.name),
      h('span', { class: 'tag sc-tag' }, p.category),
    ),
    h('p', { class: 'dim' }, p.tagline),
    h(
      'div',
      { class: 'sc-card-foot' },
      featured ? showcaseTitles(p) : null,
      h(
        'div',
        { class: 'sc-card-stats' },
        featured ? stat(p.showcaseCount, 'showcase', 'sc-stat sc-stat-showcases') : null,
        stat(p.exampleCount, 'reference example', 'sc-stat'),
      ),
    ),
  );
}

function stat(n: number, word: string, cls: string): HTMLElement {
  return h('span', { class: cls }, h('b', {}, String(n)), ` ${word}${n === 1 ? '' : 's'}`);
}

/** The showcase titles line; holds two lines' height while the titles load so the card does not jump. */
function showcaseTitles(p: PackageEntry): HTMLElement {
  const line = h('p', { class: 'sc-card-showcases' });
  const fill = (titles: string[]): void => {
    line.textContent = titles.join(' · ');
    line.title = titles.join('\n');
  };
  const ready = loadedTitles.get(p.slug);
  if (ready) {
    fill(ready);
    return line;
  }
  line.classList.add('sc-card-showcases-loading');
  let pending = titleCache.get(p.slug);
  if (!pending) {
    pending = loadShowcaseTitles(p).then((titles) => {
      loadedTitles.set(p.slug, titles);
      return titles;
    });
    titleCache.set(p.slug, pending);
  }
  pending.then(
    (titles) => {
      line.classList.remove('sc-card-showcases-loading');
      fill(titles);
    },
    (err: unknown) => {
      // The stats line still names the count; drop the empty block and let a later draw retry.
      titleCache.delete(p.slug);
      console.warn(`Showcase titles for ${p.slug} failed to load`, err);
      line.remove();
    },
  );
  return line;
}
