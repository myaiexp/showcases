// fullcalendar example: A Theme of Your Own
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Theme of Your Own',
  summary:
    'No stock theme at all: the skeleton plus class-name props pointed at your own CSS, the docs’ global-CSS way to build a theme. Day cells, headers, buttons and events are styled from scratch, and event blocks read their colour from --fc-event-color.',
  section: 'Theme',
  tags: [
    'custom themes',
    'ClassName Input',
    'dayCellClass',
    'dayHeaderClass',
    'dayRowClass',
    'buttonClass',
    'toolbarTitleClass',
    'blockEventClass',
    'listItemEventBeforeClass',
    '--fc-event-color',
  ],
  docs: [
    'pages/fullcalendar-io/docs/custom-themes-md.md',
    'pages/fullcalendar-io/docs/classname-input-md.md',
    'pages/fullcalendar-io/docs/day-cell-render-hooks-md.md',
    'pages/fullcalendar-io/docs/day-header-render-hooks-md.md',
    'pages/fullcalendar-io/docs/day-row-render-hooks-md.md',
    'pages/fullcalendar-io/docs/toolbar-render-hooks-md.md',
    'pages/fullcalendar-io/docs/block-event-render-hooks-md.md',
    'pages/fullcalendar-io/docs/list-item-event-render-hooks-md.md',
    'pages/fullcalendar-io/docs/event-render-hooks-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
