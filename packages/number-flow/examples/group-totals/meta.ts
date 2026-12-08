// number-flow example: Group Totals
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Group Totals',
  summary:
    'An order with quantity x price lines and a subtotal, tax and total, all inside one <number-flow-group>. Changing one quantity updates several flows at once and the group keeps their slides in sync.',
  section: 'Grouping',
  tags: ['number-flow-group', 'currency', 'update', 'format', 'tabular-nums'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/group.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
