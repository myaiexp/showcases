// Scroll Time: where the grid opens scrolled
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Scroll the grid, then page: with scrollTimeReset off the scroll position is kept.',
  });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      scrollTime: '08:30:00',
      scrollTimeReset: true,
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

  stage.toggle('scrollTimeReset', { checked: true, onChange: (on) => calendar.setOption('scrollTimeReset', on) });
  stage.select('scrollTime', {
    options: ['06:00', '08:30', '12:00', '16:00'].map((value) => ({ value, label: value })),
    value: '08:30',
    onChange: (v) => {
      calendar.setOption('scrollTime', v);
      calendar.scrollToTime(v);
    },
  });
  if (stage.preview) {
    const times = ['06:00', '12:00', '16:00', '08:30'];
    stage.every(1700, (i) => {
      const t = times[i % times.length]!;
      calendar.setOption('scrollTime', t);
      calendar.scrollToTime(t);
      stage.say(`scrollTime: ${t}`);
    });
  }

  return stage.dispose;
}
