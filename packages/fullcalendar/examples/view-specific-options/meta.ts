// fullcalendar example: View-Specific Options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'View-Specific Options',
  summary:
    'The views option gives one view, a view type or a duration unit its own settings: here the month view titles in digits, every timeGrid view starts at 8am, and every week-long view hides weekends. Top-level options fill in the rest.',
  section: 'Getting Started',
  tags: ['views', 'view-specific options', 'titleFormat', 'slotMinTime', 'weekends', 'Calendar::changeView'],
  docs: [
    'pages/fullcalendar-io/docs/view-specific-options-md.md',
    'pages/fullcalendar-io/docs/titleFormat-md.md',
    'pages/fullcalendar-io/docs/Calendar-changeView-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
