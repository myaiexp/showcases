// number-flow example: Market Board
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Market Board',
  summary:
    'A ticker board where each quote is three number-flows (a currency price, a signed change and a signed percent) in one <number-flow-group>, so when a price gains a digit the columns beside it slide in step; rows recolour by direction.',
  section: 'Highlights',
  tags: ['update', 'format', 'currency', 'signDisplay', 'percent', 'number-flow-group', 'tabular-nums'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/index.ts',
    'repo/packages/number-flow/src/group.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
