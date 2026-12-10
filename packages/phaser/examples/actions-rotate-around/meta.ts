// phaser example: RotateAround and random scatter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RotateAround and random scatter',
  summary:
    'Three actions on one swarm: RandomCircle scatters dots inside a disc, RotateAround swings the whole group about a point, and WrapInRectangle returns anything that drifts out of a box to the other side.',
  section: 'Actions',
  tags: ['Actions.RotateAround', 'RotateAroundDistance', 'RandomRectangle', 'RandomCircle', 'WrapInRectangle'],
  docs: ['repo/skills/actions-and-utilities/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
