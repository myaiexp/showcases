// number-flow example: Group Sync
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Group Sync',
  summary:
    'Two flows sit side by side and the left one gains digits, pushing the right one along. Without a group the neighbour jumps to its new position; inside a <number-flow-group> its slide is synced with the digits. The two rows run the same values.',
  section: 'Grouping',
  tags: ['number-flow-group', 'update', 'layout', 'format'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/group.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
