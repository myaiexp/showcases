// navcat example: Rush hour plaza
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rush hour plaza',
  summary:
    'Fifty-odd agents in one crowd cross a plaza between opposite sides, two flows cutting through each other: each keeps a path corridor, avoids pillars and neighbours, and turns round on arrival.',
  section: 'Highlights',
  tags: ['crowd.create', 'crowd.addAgent', 'crowd.requestMoveTarget', 'crowd.update', 'crowd.isAgentAtTarget', 'CrowdUpdateFlags'],
  docs: ['repo/README.md', 'repo/blocks/agents/crowd.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
