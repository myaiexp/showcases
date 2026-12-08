// number-flow example: Trailing Zero Display
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Trailing Zero Display',
  summary:
    "Two currency flows differ only in trailingZeroDisplay: 'auto' always shows cents while 'stripIfInteger' drops .00, so the decimal part fades whenever the price becomes a whole number.",
  section: 'Format and locales',
  tags: ['format', 'trailingZeroDisplay', 'currency', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
