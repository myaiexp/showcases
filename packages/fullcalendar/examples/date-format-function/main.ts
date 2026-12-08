// Date Format Function: Any format option also takes a function
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The title, headers and event times are all produced by functions.' });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      // The info carries start, end and date as year/month/day/hour/minute parts.
      titleFormat: (info) => `Q${Math.floor(info.start.month / 3) + 1} · from the ${info.start.day}th`,
      dayHeaderFormat: (info) => {
        const start = Date.UTC(info.date.year, 0, 0);
        const n = Math.round((Date.UTC(info.date.year, info.date.month, info.date.day) - start) / 86400000);
        return `${calendar.formatDate(new Date(info.date.year, info.date.month, info.date.day), { weekday: 'short' })} #${n}`;
      },
      eventTimeFormat: (info) =>
        `${String(info.start.hour).padStart(2, '0')}h${String(info.start.minute).padStart(2, '0')}`,
      events: [
        { title: 'Stand-up', start: at(mon, '09:30'), end: at(mon, '09:45'), color: '#38bdf8' },
        { title: 'Planning', start: at(mon, '10:00'), end: at(mon, '12:00'), color: '#a78bfa' },
        { title: 'Lunch & learn', start: at(mon + 1, '12:00'), end: at(mon + 1, '13:00'), color: '#34d399' },
        { title: 'Design crit', start: at(mon + 1, '14:00'), end: at(mon + 1, '15:30'), color: '#f472b6' },
        { title: 'Client call', start: at(mon + 2, '09:00'), end: at(mon + 2, '10:00'), color: '#fbbf24' },
        { title: 'Pairing', start: at(mon + 2, '13:00'), end: at(mon + 2, '16:00'), color: '#38bdf8' },
        { title: '1:1', start: at(mon + 3, '11:00'), end: at(mon + 3, '11:30'), color: '#fb7185' },
        { title: 'Review', start: at(mon + 3, '15:00'), end: at(mon + 3, '16:00'), color: '#a78bfa' },
        { title: 'Demo day', start: at(mon + 4, '14:00'), end: at(mon + 4, '16:30'), color: '#34d399' },
        { title: 'Team offsite', start: day(mon + 4), allDay: true, color: '#fbbf24' },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(1900, (i) => (i % 3 === 2 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
