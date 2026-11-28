// d3 example: A clock in eighteen specifiers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A clock in eighteen specifiers',
  summary:
    'The current time through the timeFormat directives the docs list: clock times with %L milliseconds and %p, weekday and month names, the locale’s %x, %X and %c, day of the year, Sunday-, Monday- and ISO-based weeks, the quarter, epoch milliseconds and seconds, the zone offset. A timer redraws every frame.',
  section: 'd3-time-format',
  tags: ['timeFormat', 'locale.format', 'timer'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-time-format.md', 'repo/docs/d3-timer.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
