// d3 example: A year of days laid out by d3-time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A year of days laid out by d3-time',
  summary:
    'A year of daily changes as a calendar: utcDays lists every day, getUTCDay picks its row and utcSunday.count(utcYear(d), d) its week column, with a gap per month from utcMonths. Cards step through four years, the cells recolouring on a diverging scale.',
  section: 'd3-time',
  tags: ['utcDays', 'utcSunday', 'interval.count', 'utcYear', 'utcYears', 'utcMonths', 'interval.offset', 'utcFormat', 'scaleDiverging', 'interpolatePiYG'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-time.md', 'repo/docs/d3-time-format.md', 'repo/docs/d3-scale/diverging.md', 'repo/docs/d3-scale-chromatic/diverging.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
