// Visible Range: a window sliding with the date
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'The window slides with the current date; next and prev move it one day at a time.',
  });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin, timeGridPlugin],
      initialView: 'pastAndFuture',
      views: {
        pastAndFuture: {
          type: 'timeGrid',
          // Called with the date the user has navigated to, not necessarily today.
          visibleRange: (currentDate) => {
            const start = new Date(currentDate.valueOf());
            const end = new Date(currentDate.valueOf());
            start.setDate(start.getDate() - 1);
            end.setDate(end.getDate() + 3);
            return { start, end };
          },
        },
      },
      buttons: { pastAndFuture: { text: '-1 / +2 days' } },
      headerToolbar: { start: 'prev,next today', center: 'title', end: 'pastAndFuture' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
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

  stage.button('Fixed range: next 3 days', {
    onClick: () => calendar.changeView('timeGrid', { start: day(0), end: day(3) }),
  });
  if (stage.preview) stage.every(1800, (i) => (i % 3 === 2 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
