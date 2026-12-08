// fullcalendar example: Accessible Labels with Hints
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Accessible Labels with Hints',
  summary:
    'The hint options set the spoken labels of the toolbar buttons, nav links and more links: placeholders $0 and $1 take the unit and view names, and a function can compute a label. The panel lists the aria-labels the calendar really rendered.',
  section: 'Accessibility',
  tags: ['prevHint', 'nextHint', 'todayHint', 'viewHint', 'navLinkHint', 'moreLinkHint', 'closeHint', 'eventsHint'],
  docs: ['pages/fullcalendar-io/docs/hints-md.md', 'pages/fullcalendar-io/docs/accessibility-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
