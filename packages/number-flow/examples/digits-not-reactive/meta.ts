// number-flow example: Digits Is Not Reactive
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Digits Is Not Reactive',
  summary:
    'The docs note that digits is read once. Two counters start without digits: the left one gets flow.digits assigned afterwards and keeps spinning through nine faces, the right one is rebuilt with digits and wraps in one step.',
  section: 'Digits',
  tags: ['digits', 'max', 'trend', 'createElement', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/lite.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
