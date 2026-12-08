// fullcalendar example: Resize from the End with moveEnd
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Resize from the End with moveEnd',
  summary:
    "moveEnd shifts only the end, the same as dragging an event's bottom edge. A meeting that overruns grows in 15-minute steps while its start stays put.",
  section: 'Event Model',
  tags: ['moveEnd', 'Duration'],
  docs: ['pages/fullcalendar-io/docs/Event-moveEnd-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
