// fullcalendar example: Continuing Events with isStart and isEnd
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Continuing Events with isStart and isEnd',
  summary:
    'A multi-day event is drawn once per week row. The info passed to eventContent says whether this piece isStart or isEnd of the event, so the text can show arrows where the event carries on from an earlier week or into the next.',
  section: 'Event Render Hooks',
  tags: ['eventContent', 'isStart', 'isEnd', 'isMirror', 'level'],
  docs: ['pages/fullcalendar-io/docs/event-render-hooks-md.md', 'pages/fullcalendar-io/docs/event-display-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
