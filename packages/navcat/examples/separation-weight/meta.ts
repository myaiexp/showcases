// navcat example: Separation weight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Separation weight',
  summary:
    'Twenty-four agents repeatedly gather at the centre of a floor and fan back out, steered by SEPARATION alone. A slider changes separationWeight: low values let them pile up, high values hold them apart.',
  section: 'Crowd Simulation',
  tags: ['separationWeight', 'CrowdUpdateFlags', 'SEPARATION', 'crowd.addAgent'],
  docs: ['repo/blocks/agents/crowd.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
