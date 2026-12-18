// crashcat example: Tower and cannon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tower and cannon',
  summary:
    'A tower of crossed planks settles and falls asleep; cannonballs with linear-cast continuous collision smash into it, waking the planks they hit.',
  section: 'Highlights',
  tags: ['MotionQuality.LINEAR_CAST', 'body.sleeping', 'rigidBody.setLinearVelocity', 'box.create'],
  docs: ['repo/README.md', 'repo/src/body/motion-properties.ts', 'repo/src/body/sleep.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
