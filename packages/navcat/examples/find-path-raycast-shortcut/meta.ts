// navcat example: Raycast shortcuts in findPath
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Raycast shortcuts in findPath',
  summary:
    'Two findPath calls between the same pins across a plaza of pillars: one plain, one with FindPathOptions.raycastDistance, which lets the search take any-angle shortcuts. A slider changes the distance.',
  section: 'Querying',
  tags: ['findPath', 'FindPathOptions', 'raycastDistance'],
  docs: ['repo/README.md', 'repo/src/query/find-path.ts', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
