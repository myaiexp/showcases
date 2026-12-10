// phaser example: Timeline control and conditions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Timeline control and conditions',
  summary:
    'Timeline events can carry an if callback that skips them, and the timeline itself can be paused, resumed, sped up and reset. The progress bar reads getProgress while a controller changes its timeScale.',
  section: 'Time and Timers',
  tags: ['timeline.pause', 'resume', 'timeScale', 'getProgress', 'if', 'reset'],
  docs: ['repo/skills/time-and-timers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
