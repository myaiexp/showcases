// Day Header Hooks: custom column headings with counts
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: "Headings show an event count; today's heading is highlighted by its class.",
  });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      dayHeaderAlign: 'center',
      dayHeaderRowClass: 'dh-row',
      dayHeaderDividerClass: 'dh-rule',
      dayHeaderClass: (info) => (info.isToday ? 'dh-today' : ''),
      dayHeaderContent: (info) => {
        const n = calendar
          .getEvents()
          .filter((e) => !e.allDay && e.start?.toDateString() === info.date.toDateString()).length;
        const box = document.createElement('div');
        box.className = 'dh';
        const wd = document.createElement('span');
        wd.textContent = info.date.toLocaleDateString('en', { weekday: 'short' });
        const num = document.createElement('b');
        num.textContent = String(info.date.getDate());
        const count = document.createElement('i');
        count.textContent = n ? `${n} event${n === 1 ? '' : 's'}` : 'free';
        box.append(wd, num, count);
        return { domNodes: [box] };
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

  if (stage.preview) stage.every(1900, (i) => (i % 3 === 2 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
