// fullcalendar example: progressiveEventRendering
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'progressiveEventRendering',
  summary:
    'With two async sources, progressiveEventRendering true draws each one as soon as it arrives, while false waits and draws both together in a single render. The caption counts what is on screen when the slow source is still pending.',
  section: 'Event Display',
  tags: ['progressiveEventRendering', 'eventSources', 'loading', 'eventsSet'],
  docs: [
    'pages/fullcalendar-io/docs/progressiveEventRendering-md.md',
    'pages/fullcalendar-io/docs/eventsSet-md.md',
    'pages/fullcalendar-io/docs/events-function-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
