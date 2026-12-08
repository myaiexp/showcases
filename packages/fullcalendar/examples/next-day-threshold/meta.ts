// fullcalendar example: nextDayThreshold for Overnight Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'nextDayThreshold for Overnight Events',
  summary:
    'A timed event that runs past midnight normally gets a second day in month view, even if it ends at 00:30. nextDayThreshold sets how far into the next day it must run before that second day is drawn.',
  section: 'Event Display',
  tags: ['nextDayThreshold', 'setOption'],
  docs: ['pages/fullcalendar-io/docs/nextDayThreshold-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
