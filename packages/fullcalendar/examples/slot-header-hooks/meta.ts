// fullcalendar example: Slot Header Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slot Header Hooks',
  summary:
    'slotHeaderContent rewrites each hour label, here with a sun for the day and a moon for the evening, slotHeaderClass marks the major hours and slotHeaderDividerClass tints the line beside the labels.',
  section: 'Date Display',
  tags: [
    'slotHeaderContent',
    'slotHeaderClass',
    'slotHeaderInnerClass',
    'slotHeaderDividerClass',
    'isMajor',
    'isMinor',
  ],
  docs: [
    'pages/fullcalendar-io/docs/slot-header-render-hooks-md.md',
    'pages/fullcalendar-io/docs/slot-header-divider-render-hooks-md.md',
    'pages/fullcalendar-io/docs/slot-header-row-render-hooks-md.md',
    'pages/fullcalendar-io/docs/date-display-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
