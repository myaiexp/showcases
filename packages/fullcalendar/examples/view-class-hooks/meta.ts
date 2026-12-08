// fullcalendar example: View Class and Mount Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'View Class and Mount Hooks',
  summary:
    "viewClass names the view's root element, so CSS can differ per view, and viewDidMount and viewWillUnmount fire as views come and go. A week view gets a stripe, the month a tinted background.",
  section: 'View API',
  tags: ['viewClass', 'viewDidMount', 'viewWillUnmount', 'view'],
  docs: [
    'pages/fullcalendar-io/docs/view-render-hooks-md.md',
    'pages/fullcalendar-io/docs/view-api-md.md',
    'pages/fullcalendar-io/docs/classname-input-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
