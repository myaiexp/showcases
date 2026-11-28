// d3 example: Floor, round and ceil on a timeline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Floor, round and ceil on a timeline',
  summary:
    'An instant sweeps across a week while four intervals snap it: utcHour.every(6), utcDay, utcMonday and utcMonth each show where interval.floor, interval.round and interval.ceil land, over tick marks from interval.range. The month lane floors to 1 March and ceils to 1 April.',
  section: 'd3-time',
  tags: ['interval.floor', 'interval.round', 'interval.ceil', 'interval.range', 'interval.every', 'utcHour', 'utcDay', 'utcMonday', 'utcMonth', 'scaleUtc', 'utcFormat', 'timer'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-time.md', 'repo/docs/d3-scale/time.md', 'repo/docs/d3-time-format.md', 'repo/docs/d3-timer.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
