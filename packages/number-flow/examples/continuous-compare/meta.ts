// number-flow example: Continuous Compare
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Continuous Compare',
  summary:
    'The same values go to two flows. The left one has plugins = [continuous]; the right one has none, so its digits go straight to their targets and the jump reads as a swap.',
  section: 'Plugins',
  tags: ['plugins', 'continuous', 'trend', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/plugins/continuous.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
