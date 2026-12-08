// number-flow example: Group Descendants
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Group Descendants',
  summary:
    'A <number-flow-group> syncs every descendant flow, not just its children. Here one flow is wrapped in three nested boxes and its neighbour sits in a different branch, and they still slide together.',
  section: 'Grouping',
  tags: ['number-flow-group', 'descendants', 'update', 'querySelectorAll'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/group.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
