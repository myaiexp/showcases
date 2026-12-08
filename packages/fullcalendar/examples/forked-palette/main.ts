// Fork a Palette: the Pulse theme with a palette of your own instead of a stock one
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';
import { aurora } from './palette.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  // The forked palette, in place of import 'fullcalendar/themes/pulse/palettes/red.css'.
  stage.palette(aurora);
  const mon = weekday(1);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin, dayGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek' },
      slotMinTime: '07:00',
      slotMaxTime: '19:00',
      expandRows: true,
      nowIndicator: true,
      events: [
        { title: 'Dark-sky window', start: at(mon + 1, '07:00'), end: at(mon + 1, '10:00'), display: 'background' },
        { title: 'Aurora forecast', start: at(mon, '09:00'), end: at(mon, '10:00') },
        { title: 'Camera check', start: at(mon + 2, '13:00'), end: at(mon + 2, '14:30') },
        { title: 'Night shoot', start: at(mon + 3, '16:00'), end: at(mon + 3, '19:00') },
        { title: 'Trip north', start: day(mon + 4), end: day(mon + 6) },
      ],
    }),
  );
  calendar.render();
  stage.say('Pulse · forked “aurora” palette');

  if (stage.preview) stage.every(2500, (i) => calendar.changeView(i % 2 ? 'timeGridWeek' : 'dayGridMonth'));

  return stage.dispose;
}
