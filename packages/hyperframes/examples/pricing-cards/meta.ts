// hyperframes example: One card composition, three plans
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One card composition, three plans',
  summary:
    'card.html declares four variables (plan, price, accent, featured) and is placed three times by data-composition-src, each host passing its own data-variable-values. Inside, getVariables() returns that copy’s values: the price counts up to its own number and only the Team card shows its badge. The hosts are 520 × 760 windows placed side by side with the parent’s CSS.',
  section: 'Highlights',
  tags: ['data-composition-src', 'data-composition-variables', 'data-variable-values', '__hyperframes.getVariables', '<template>', 'nested composition'],
  docs: [
    'repo/docs/concepts/variables.mdx',
    'repo/docs/concepts/compositions.mdx',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
