// Row and Column Event Hooks
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'The all-day bar and the timed blocks are styled by different hook families.',
  });
  const mon = weekday(1);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      events: [
        { title: 'Trade fair', start: day(mon + 1), end: day(mon + 4), allDay: true, color: '#f97316' },
        { title: 'Booth setup', start: at(mon + 1, '09:00'), end: at(mon + 1, '11:00'), color: '#6366f1' },
        { title: 'Talk', start: at(mon + 2, '10:00'), end: at(mon + 2, '12:00'), color: '#10b981' },
        { title: 'Teardown', start: at(mon + 3, '13:00'), end: at(mon + 3, '15:00'), color: '#ec4899' },
      ],
      // all rectangular events
      blockEventClass: 'blocky',
      // only the horizontal all-day bars
      rowEventClass: 'bar',
      // only the vertical timed blocks
      columnEventClass: 'column',
      // decoration inside the bar's start and end caps
      rowEventBeforeContent: () => ({ domNodes: [cap('▶')] }),
      rowEventAfterContent: () => ({ domNodes: [cap('◀')] }),
    }),
  );
  calendar.render();
  stage.say('row + column + block event hooks');

  return stage.dispose;
}

function cap(text: string): HTMLElement {
  const span = document.createElement('span');
  span.className = 'cap';
  span.textContent = text;
  return span;
}
