// crashcat example: Domino spiral
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Domino spiral',
  summary:
    'Over a hundred dominoes stand on an Archimedean spiral and fall asleep; one impulse at the top of the first starts a wave that wakes and topples each in turn.',
  section: 'Highlights',
  tags: ['rigidBody.addImpulseAtPosition', 'body.sleeping', 'rigidBody.setTransform', 'allowSleeping'],
  docs: ['repo/README.md', 'repo/src/body/rigid-body.ts', 'repo/src/body/sleep.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
