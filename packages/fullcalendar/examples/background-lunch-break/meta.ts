// fullcalendar example: Background Event Shading
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Background Event Shading',
  summary:
    'An event with display background is drawn as a shaded band behind the others instead of a block. Recurring lunch breaks and a maintenance window use it to colour a time grid, with backgroundEventColor setting the default tint.',
  section: 'Background Events',
  tags: ['display', 'background', 'backgroundEventColor', 'daysOfWeek', 'className'],
  docs: [
    'pages/fullcalendar-io/docs/background-events-md.md',
    'pages/fullcalendar-io/docs/backgroundEventColor-md.md',
    'pages/fullcalendar-io/docs/eventDisplay-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
