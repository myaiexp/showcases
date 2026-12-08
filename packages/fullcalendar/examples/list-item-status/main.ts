// List Item Status: row and dot styled by status
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import listPlugin from 'fullcalendar/list';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Row and dot are styled from a status stored in extendedProps.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, listPlugin],
      initialView: 'listWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      listItemEventClass: (info) => `row-${info.event.extendedProps.status}`,
      listItemEventBeforeClass: (info) => `dot-${info.event.extendedProps.status}`,
      listItemEventTitleClass: (info) => (info.event.extendedProps.status === 'done' ? 'title-done' : ''),
      events: [
        { title: 'Send invoices', start: at(-1, '09:00'), extendedProps: { status: 'done' } },
        { title: 'Fix login bug', start: at(0, '10:00'), extendedProps: { status: 'urgent' } },
        { title: 'Review pull requests', start: at(0, '13:00'), extendedProps: { status: 'open' } },
        { title: 'Write release notes', start: at(1, '11:00'), extendedProps: { status: 'open' } },
        { title: 'Deploy', start: at(2, '16:00'), extendedProps: { status: 'urgent' } },
        { title: 'Team lunch', start: at(3, '12:00'), extendedProps: { status: 'open' } },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(1800, (i) => calendar.changeView(i % 2 ? 'listWeek' : 'listDay'));

  return stage.dispose;
}
