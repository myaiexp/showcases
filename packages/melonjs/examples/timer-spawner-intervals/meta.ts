// melonjs example: Engine timers: setInterval spawner, setTimeout expiry, clearInterval
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Engine timers: setInterval spawner, setTimeout expiry, clearInterval',
  summary:
    'A spawner made with timer.setInterval drops coins, and each coin removes itself with timer.setTimeout. The slider clears the interval and starts a new one.',
  section: 'Scenes and state',
  tags: ['timer.setInterval', 'timer.setTimeout', 'timer.clearInterval', 'Container.removeChild', 'Tween'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
