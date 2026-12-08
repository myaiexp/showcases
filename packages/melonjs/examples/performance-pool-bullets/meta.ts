// melonjs example: Pooling spawned objects with createPool
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pooling spawned objects with createPool',
  summary:
    'A turret fires bullets that fly across and are removed. With createPool the removed bullets come back from the pool, and the constructor count stops growing, while the plain new-per-bullet toggle keeps allocating.',
  section: 'Performance',
  tags: ['createPool', 'pool.get', 'onResetEvent', 'Container.removeChild', 'Sprite'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-performance/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-sprites-and-animation/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
