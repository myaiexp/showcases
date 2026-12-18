// One gallery card: a live preview of an example, linking to its full view

import type { PreviewHost } from '../preview/host.ts';
import { type ExampleEntry, loadMount } from '../registry.ts';
import { formatRoute } from '../router.ts';
import { h } from '../ui/dom.ts';

export function exampleCard(ex: ExampleEntry, host: PreviewHost): HTMLElement {
  const stage = h('div', { class: 'sc-stage' });
  const card = h(
    'a',
    {
      class: ex.kind === 'showcase' ? 'sc-card sc-example-card sc-showcase-card' : 'sc-card sc-example-card',
      href: formatRoute({ view: 'example', pkg: ex.pkg, example: ex.slug }),
    },
    stage,
    h('div', { class: 'sc-card-title' }, ex.title),
    h('p', { class: 'dim' }, ex.summary),
    ex.provenance === 'legacy' ? h('span', { class: 'tag sc-tag sc-tag-legacy' }, 'legacy') : null,
  );
  if (ex.audio) {
    stage.append(h('div', { class: 'sc-stage-static' }, '♪ Sound example: open to play'));
  } else {
    host.observe(stage, `${ex.pkg}/${ex.slug}`, () => loadMount(ex.pkg, ex.slug));
  }
  return card;
}
