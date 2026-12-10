// navcat example: Crowd update flags
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Crowd update flags',
  summary:
    'Two squads cross on interleaved lanes. Cyan agents have no CrowdUpdateFlags and walk through each other; the orange squad can use SEPARATION, OBSTACLE_AVOIDANCE or both, chosen from a select.',
  section: 'Crowd Simulation',
  tags: ['CrowdUpdateFlags', 'OBSTACLE_AVOIDANCE', 'SEPARATION', 'crowd.addAgent'],
  docs: ['repo/blocks/agents/crowd.ts', 'repo/README.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
