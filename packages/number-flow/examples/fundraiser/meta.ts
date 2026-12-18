// number-flow example: Fundraiser
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fundraiser',
  summary:
    'A crowdfunding panel where each donation updates five flows at once: the currency total (grouped with its "of $50,000" goal, a numberPrefix, so the line slides as one), percent funded, backer count and average gift, beside a progress bar.',
  section: 'Highlights',
  tags: ['number-flow-group', 'numberPrefix', 'currency', 'percent', 'maximumFractionDigits', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/group.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
