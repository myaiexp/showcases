// fullcalendar example: Resize from the Start with moveStart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Resize from the Start with moveStart',
  summary:
    'moveStart shifts only the start, which is the same as resizing an event from its top edge. The end stays where it was, so the event gets longer or shorter.',
  section: 'Event Model',
  tags: ['moveStart', 'Duration'],
  docs: ['pages/fullcalendar-io/docs/Event-moveStart-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
