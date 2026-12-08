// number-flow example: renderInnerHTML
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'renderInnerHTML',
  summary:
    'renderInnerHTML(value, { locales, format }) returns the server markup of a flow: a declarative shadow root with the formatted digits. The example sets that string into a new element, shows it unhydrated, then the first update() with the same value hydrates it and the next update animates.',
  section: 'Utilities',
  tags: ['renderInnerHTML', 'SSR', 'hydration', 'setHTMLUnsafe', 'locales', 'format', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/ssr.ts',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
