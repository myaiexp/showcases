// fullcalendar example: RRule: Skip Dates with exdate and exrule
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RRule: Skip Dates with exdate and exrule',
  summary:
    'exdate removes single dates from an rrule series and exrule removes everything a second rule would produce. A weekly stand-up skips next Wednesday and takes a whole fortnight off.',
  section: 'Plugins',
  tags: ['exdate', 'exrule', 'rrule'],
  docs: ['pages/fullcalendar-io/docs/rrule-plugin-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
