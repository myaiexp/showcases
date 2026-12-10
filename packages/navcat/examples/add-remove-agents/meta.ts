// navcat example: Adding and removing agents
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Adding and removing agents',
  summary:
    'A gate keeps adding agents with crowd.addAgent; each walks to an exit and is taken out with crowd.removeAgent on arrival. crowd.resetMoveTarget halts them in place until they are sent on again.',
  section: 'Crowd Simulation',
  tags: ['crowd.addAgent', 'crowd.removeAgent', 'crowd.resetMoveTarget', 'crowd.isAgentAtTarget'],
  docs: ['repo/blocks/agents/crowd.ts', 'repo/README.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
