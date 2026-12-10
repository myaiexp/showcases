// navcat example: Random patrol
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Random patrol',
  summary:
    'An agent patrols a plaza forever: findRandomPoint picks the next destination, findPath returns the route, and the agent walks the corner points before choosing again.',
  section: 'Querying',
  tags: ['findRandomPoint', 'findPath'],
  docs: ['repo/README.md', 'repo/src/query/find-path.ts', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
