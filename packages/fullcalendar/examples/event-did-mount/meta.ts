// fullcalendar example: eventDidMount and eventWillUnmount
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'eventDidMount and eventWillUnmount',
  summary:
    "eventDidMount fires once the event's element is in the DOM and gets that element as info.el; eventWillUnmount fires before it leaves. Use them to attach tooltips, data attributes or third-party widgets and to clean them up.",
  section: 'Event Render Hooks',
  tags: ['eventDidMount', 'eventWillUnmount', 'el', 'addEvent', 'remove'],
  docs: ['pages/fullcalendar-io/docs/event-render-hooks-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
