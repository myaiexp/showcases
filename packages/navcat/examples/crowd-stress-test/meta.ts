// navcat example: Crowd stress test
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Crowd stress test',
  summary:
    'Up to four hundred agents in one crowd wander a maze, each replanning on arrival. The page times crowd.update per frame and a select changes the count; cards run forty.',
  section: 'Crowd Simulation',
  tags: ['crowd.create', 'crowd.update', 'crowd.addAgent', 'maxIterationsPerUpdate'],
  docs: ['repo/blocks/agents/crowd.ts', 'repo/README.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
