// Now Indicator: line and marker at the current time
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'The line is the real current time; the grid opened scrolled to two hours before it.',
  });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      nowIndicator: true,
      nowIndicatorSnap: 'auto',
      // Open on the present: the line would be off-screen under the default 6am scroll.
      scrollTime: `${String(Math.max(0, new Date().getHours() - 2)).padStart(2, '0')}:00:00`,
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

  stage.toggle('nowIndicator', { checked: true, onChange: (on) => calendar.setOption('nowIndicator', on) });
  stage.select<boolean | 'auto'>('nowIndicatorSnap', {
    options: [
      { value: 'auto', label: 'auto' },
      { value: true, label: 'true' },
      { value: false, label: 'false' },
    ],
    value: 'auto',
    onChange: (v) => calendar.setOption('nowIndicatorSnap', v),
  });
  if (stage.preview)
    stage.every(1800, (i) => {
      calendar.setOption('nowIndicator', i % 2 === 1);
      stage.say(`nowIndicator: ${i % 2 === 1}`);
    });

  return stage.dispose;
}
