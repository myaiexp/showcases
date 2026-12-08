// Fallback Event Durations: end-less events drawn with a chosen length
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'None of these events has an end. Resize the fallbacks.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      expandRows: true,
      defaultTimedEventDuration: '01:00',
      defaultAllDayEventDuration: { days: 1 },
      events: [
        { title: 'Call', start: at(0, '09:00') },
        { title: 'Review', start: at(1, '11:00') },
        { title: 'Workshop', start: at(2, '13:00') },
        { title: 'Holiday', start: day(3), allDay: true },
      ],
    }),
  );
  calendar.render();

  const timed = (hours: number) => {
    calendar.setOption('defaultTimedEventDuration', { hours });
    stage.say(`events with no end: timed ones last ${hours} h`);
  };
  const allDay = (days: number) => {
    calendar.setOption('defaultAllDayEventDuration', { days });
    stage.say(`events with no end: all-day ones last ${days} day(s)`);
  };
  stage.slider('Timed hours', { min: 1, max: 4, step: 1, value: 1, onInput: timed });
  stage.slider('All-day days', { min: 1, max: 3, step: 1, value: 1, onInput: allDay });
  if (stage.preview) {
    stage.every(2000, (i) => {
      allDay(1 + ((i >> 1) % 3));
      timed(1 + (i % 4));
    });
  }

  return stage.dispose;
}
