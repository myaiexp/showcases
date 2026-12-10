// phaser example: Repeating timer progress
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Repeating timer progress',
  summary:
    'A timer with repeat: 9 fires ten times. The inner ring shows getProgress for the current interval, the outer ring getOverallProgress across all repeats, and the text reads getRepeatCount and getRemaining.',
  section: 'Time and Timers',
  tags: ['time.addEvent', 'repeat', 'getProgress', 'getOverallProgress', 'getRepeatCount', 'getRemaining'],
  docs: ['repo/skills/time-and-timers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
