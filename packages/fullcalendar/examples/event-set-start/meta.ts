// fullcalendar example: Move a Start with setStart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Move a Start with setStart',
  summary:
    'setStart changes only the start, so the event grows or shrinks. With maintainDuration the end follows and the event keeps its length. The same shift is applied to both events here so the difference shows.',
  section: 'Event Model',
  tags: ['setStart', 'maintainDuration'],
  docs: ['pages/fullcalendar-io/docs/Event-setStart-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
