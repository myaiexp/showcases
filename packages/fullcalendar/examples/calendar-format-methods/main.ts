// Calendar Format Methods: format the visible range
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import fiLocale from 'fullcalendar/locales/fi';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, dayGridPlugin, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: 'timeGridWeek,timeGridDay' },
      locale: fiLocale,
      timeZone: 'Europe/Helsinki',
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      datesSet: (info) => {
        // All three use the calendar's Finnish locale and Helsinki clock.
        const first = calendar.formatDate(info.view.activeStart, { weekday: 'long', day: 'numeric', month: 'long' });
        const iso = calendar.formatIso(info.view.activeStart);
        const range = calendar.formatRange(info.view.activeStart, info.view.activeEnd, {
          month: 'short',
          day: 'numeric',
          isEndExclusive: true,
        });
        stage.say(`${first} | ${iso} | ${range}`);
        stage.log(`formatIso(activeStart): ${iso}`);
        stage.log(`formatRange(isEndExclusive): ${range}`);
      },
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

  if (stage.preview) stage.every(1900, (i) => calendar.next());

  return stage.dispose;
}
