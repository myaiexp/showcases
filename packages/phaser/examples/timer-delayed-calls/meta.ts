// phaser example: Delayed calls
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Delayed calls',
  summary:
    'time.delayedCall schedules a one-shot callback on the scene clock. A row of lamps is lit by eight separate delayed calls at growing delays, then switched off and scheduled again.',
  section: 'Time and Timers',
  tags: ['time.delayedCall', 'TimerEvent', 'time.now'],
  docs: ['repo/skills/time-and-timers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
