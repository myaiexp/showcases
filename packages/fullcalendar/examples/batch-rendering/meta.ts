// fullcalendar example: Batch Rendering
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Batch Rendering',
  summary:
    'calendar.batchRendering(fn) runs a group of changes (a view switch and a dozen added events) and rerenders once at the end. The counter shows how many times the view rendered for the same work, batched and unbatched.',
  section: 'Getting Started',
  tags: ['Calendar::batchRendering', 'Calendar::changeView', 'Calendar::addEvent', 'viewDidMount', 'eventsSet'],
  docs: [
    'pages/fullcalendar-io/docs/Calendar-batchRendering-md.md',
    'pages/fullcalendar-io/docs/rerenderDelay-md.md',
    'pages/fullcalendar-io/docs/eventsSet-md.md',
    'pages/fullcalendar-io/docs/Calendar-changeView-md.md',
    'pages/fullcalendar-io/docs/Calendar-addEvent-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
