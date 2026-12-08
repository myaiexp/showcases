// fullcalendar example: Day Narrow Width
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Day Narrow Width',
  summary:
    'When a day column gets narrower than dayNarrowWidth its header and date text switch to short forms, and render hooks see isNarrow true. Slide the threshold up to force the narrow layout.',
  section: 'Date Display',
  tags: ['dayNarrowWidth', 'isNarrow', 'dayHeaderContent', 'timeGridWeek'],
  docs: [
    'pages/fullcalendar-io/docs/dayNarrowWidth-md.md',
    'pages/fullcalendar-io/docs/day-header-render-hooks-md.md',
    'pages/fullcalendar-io/docs/date-display-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
