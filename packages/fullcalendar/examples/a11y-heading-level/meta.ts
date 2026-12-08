// fullcalendar example: Heading Level of the Title
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Heading Level of the Title',
  summary:
    "The toolbar title is a div with an aria-level, so it takes part in the page's heading outline without changing how it looks. headingLevel sets that level to fit the page the calendar sits in, and the caption reads the attribute back.",
  section: 'Accessibility',
  tags: ['headingLevel', 'aria-level', 'setOption'],
  docs: ['pages/fullcalendar-io/docs/headingLevel-md.md', 'pages/fullcalendar-io/docs/accessibility-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
