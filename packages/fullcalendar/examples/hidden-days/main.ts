// Hidden Days: hiddenDays removes any weekdays by index, not only the weekend
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

const SETS = {
  none: [],
  weekend: [0, 6],
  'Fri-Sun': [0, 5, 6],
  'Mon-Tue': [1, 2],
  'Wed only': [0, 1, 2, 4, 5, 6],
} as const;
type Name = keyof typeof SETS;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick which weekdays are hidden.' });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      hiddenDays: [0, 6],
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
    calendar.setOption('hiddenDays', [...SETS[name]]);
    stage.say(`hiddenDays: [${SETS[name].join(', ')}]`);
  };
  const names = Object.keys(SETS) as Name[];
  stage.select('hiddenDays', {
    options: names.map((value) => ({ value, label: value })),
    value: 'weekend',
    onChange: apply,
  });
  if (stage.preview) stage.every(1700, (i) => apply(names[(i + 1) % names.length]!));

  return stage.dispose;
}
