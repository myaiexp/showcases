// Event Class Hooks
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Past events fade, today’s have a ring, the rest are plain.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '17:00',
      expandRows: true,
      events: [
        { title: 'Retro', start: at(-2, '10:00'), end: at(-2, '11:00') },
        { title: 'Sync', start: at(-1, '13:00'), end: at(-1, '14:00') },
        { title: 'Planning', start: at(0, '09:00'), end: at(0, '11:00') },
        { title: 'Review', start: at(1, '14:00'), end: at(1, '15:30') },
        { title: 'Demo', start: at(2, '10:30'), end: at(2, '11:30') },
      ],
      // a function of the event info: a string of class names comes back
      eventClass: (info) => (info.isPast ? 'is-past' : info.isToday ? 'is-today' : 'is-future'),
      // the inner wrapper and the text pieces take their own classes
      eventInnerClass: 'ev-inner',
      eventTitleClass: 'ev-title',
      eventTimeClass: 'ev-time',
    }),
  );
  calendar.render();
  stage.say('eventClass(info): past, today, future');

  return stage.dispose;
}
