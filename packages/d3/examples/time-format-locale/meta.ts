// d3 example: Calendars in other languages
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Calendars in other languages',
  summary:
    'One month drawn as a calendar in three locales made with timeFormatLocale: the docs’ en-US definition, Finnish and Spanish. Each locale’s utcFormat writes the title (%B %Y), the weekday heads (%a), %x and %c, and its utcParse reads the title back.',
  section: 'd3-time-format',
  tags: ['timeFormatLocale', 'locale.utcFormat', 'locale.utcParse', 'utcDays', 'utcSunday', 'utcMonths'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-time-format.md', 'repo/docs/d3-time.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
