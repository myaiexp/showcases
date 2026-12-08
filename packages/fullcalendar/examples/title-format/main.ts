// Title Format: object, per-view and function titles
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

const FORMATS = {
  'month year': { year: 'numeric', month: 'long' },
  'short with weekday': { month: 'short', day: 'numeric', weekday: 'short' },
  '2-digit': { year: '2-digit', month: '2-digit', day: '2-digit' },
  'week of year': { year: 'numeric', month: 'long', week: 'long' },
} as const;
type Name = keyof typeof FORMATS | 'function';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Same date, five title formats.' });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: 'dayGridMonth,timeGridWeek,timeGridDay' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      titleFormat: FORMATS['month year'],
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

  const apply = (name: Name) => {
    // A function gets the same date info a formatter would and returns the whole title.
    if (name === 'function')
      calendar.setOption(
        'titleFormat',
        (info) => `Plan for ${info.start.day}.${info.start.month + 1}.${info.start.year}`,
      );
    else calendar.setOption('titleFormat', FORMATS[name]);
    stage.say(`titleFormat: ${name}`);
  };
  const names: Name[] = [...(Object.keys(FORMATS) as Name[]), 'function'];
  stage.select('titleFormat', {
    options: names.map((value) => ({ value, label: value })),
    value: names[0]!,
    onChange: apply,
  });
  if (stage.preview) stage.every(1800, (i) => apply(names[(i + 1) % names.length]!));

  return stage.dispose;
}
