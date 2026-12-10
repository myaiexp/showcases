// phaser example: Timer callback arguments and scope
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Timer callback arguments and scope',
  summary:
    'addEvent and delayedCall can pass an args array to the callback. Six timers share one callback and each is created with its own colour, row and delay in args; removeAllEvents clears them together.',
  section: 'Time and Timers',
  tags: ['time.addEvent', 'args', 'callbackScope', 'delayedCall', 'removeAllEvents'],
  docs: ['repo/skills/time-and-timers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
