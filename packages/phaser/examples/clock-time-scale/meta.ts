// phaser example: Clock time scale and pause
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Clock time scale and pause',
  summary:
    'this.time.timeScale slows or speeds every timer in the scene, a timer\'s own timeScale multiplies with it, and pausing the clock or one timer freezes it. Three metronomes show the combinations.',
  section: 'Time and Timers',
  tags: ['time.timeScale', 'timer.timeScale', 'time.paused', 'timer.paused'],
  docs: ['repo/skills/time-and-timers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
