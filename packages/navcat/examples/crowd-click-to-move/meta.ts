// navcat example: Click to move a squad
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Click to move a squad',
  summary:
    'Fourteen agents in one crowd. A click is snapped with findNearestPoly and handed to every agent through crowd.requestMoveTarget; crowd.update then plans, steers and avoids. Cards pick a new target every few seconds.',
  section: 'Crowd Simulation',
  tags: ['crowd.create', 'crowd.addAgent', 'crowd.requestMoveTarget', 'crowd.update'],
  docs: ['repo/README.md', 'repo/blocks/agents/crowd.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
