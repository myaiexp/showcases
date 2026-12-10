// navcat example: Agent corners
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Agent corners',
  summary:
    'Five agents wander a courtyard. Each keeps agent.corners, the next few corner points of its path corridor, and steers toward the first; every agent is drawn with a line through its corners.',
  section: 'Crowd Simulation',
  tags: ['agent.corners', 'crowd.update', 'ANTICIPATE_TURNS'],
  docs: ['repo/blocks/agents/crowd.ts', 'repo/blocks/agents/path-corridor.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
