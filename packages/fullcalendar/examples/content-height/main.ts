// Content Height: size only the view area
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Drag the slider: the toolbar keeps its size, only the grid changes.' });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      // height auto + contentHeight: the view area gets exactly this many pixels.
      height: 'auto',
      contentHeight: 300,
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

  const apply = (px: number) => {
    calendar.setOption('contentHeight', px);
    stage.say(`contentHeight: ${px}`);
  };
  stage.slider('contentHeight', { min: 160, max: 480, step: 10, value: 300, format: (v) => `${v}px`, onInput: apply });
  if (stage.preview) stage.every(1500, (i) => apply([200, 300, 380, 300][i % 4]!));

  return stage.dispose;
}
