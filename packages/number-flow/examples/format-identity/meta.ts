// number-flow example: Format Identity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Format Identity',
  summary:
    "Two flows get the same currency change after an update(): the left one mutates its format object in place and stays on the old currency, the right one assigns a new object and switches.",
  section: 'Format and locales',
  tags: ['format', 'update', 'identity', 'currency'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
