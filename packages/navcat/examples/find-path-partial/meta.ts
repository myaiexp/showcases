// navcat example: Partial paths to a cut-off goal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Partial paths to a cut-off goal',
  summary:
    'Five islands with no bridges: ask findPath for a goal on another island and it still succeeds, returning a path to the closest reachable point. The example reads PARTIAL_PATH from nodePathFlags to tell.',
  section: 'Querying',
  tags: ['findPath', 'FindNodePathResultFlags', 'PARTIAL_PATH'],
  docs: ['repo/README.md', 'repo/src/query/find-path.ts', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
