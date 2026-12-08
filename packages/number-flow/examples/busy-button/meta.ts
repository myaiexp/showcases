// number-flow example: Busy Button
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Busy Button',
  summary:
    'A Roll button is disabled on animationsstart and enabled again on animationsfinish, so it cannot be pressed while the digits are still moving.',
  section: 'Events',
  tags: ['animationsstart', 'animationsfinish', 'update', 'disabled'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/lite.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
