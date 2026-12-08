// fullcalendar example: Slot Lane Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slot Lane Hooks',
  summary:
    "slotLaneClass styles the long strip of each time slot across all days. It receives the slot's time and isMajor flag, so the lunch hour can be shaded and every hour line made stronger.",
  section: 'Date Display',
  tags: ['slotLaneClass', 'isMajor', 'isMinor', 'timeGridWeek'],
  docs: ['pages/fullcalendar-io/docs/slot-lane-render-hooks-md.md', 'pages/fullcalendar-io/docs/date-display-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
