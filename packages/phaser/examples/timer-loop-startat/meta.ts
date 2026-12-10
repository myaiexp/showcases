// phaser example: Loops and startAt
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Loops and startAt',
  summary:
    'Three looping timers with different delays beat in a column. One starts from zero, one uses startAt to fire almost at once, and one is removed after a few beats with timer.remove().',
  section: 'Time and Timers',
  tags: ['time.addEvent', 'loop', 'startAt', 'delay', 'remove'],
  docs: ['repo/skills/time-and-timers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
