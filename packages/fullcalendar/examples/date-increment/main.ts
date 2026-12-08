// Date Increment: dateIncrement sets how far prev and next travel
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

const STEPS = {
  '1 day': { days: 1 },
  '3 days': { days: 3 },
  '2 weeks': { weeks: 2 },
  '1 month': { months: 1 },
} as const;
type Name = keyof typeof STEPS;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick the step, then press next: the visible week jumps that far.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      dateIncrement: STEPS['1 day'],
      events: [
        { title: 'Design review', start: at(-8, '10:00'), end: at(-8, '11:00'), color: '#a78bfa' },
        { title: 'Launch week', start: day(-6), end: day(-2), color: '#38bdf8' },
        { title: 'Dentist', start: at(-3, '15:30'), color: '#fb7185' },
        { title: 'Team lunch', start: at(-1, '12:00'), end: at(-1, '13:00'), color: '#34d399' },
        { title: 'Stand-up', start: at(0, '09:30'), end: at(0, '09:45'), color: '#38bdf8' },
        { title: 'Client call', start: at(0, '14:00'), end: at(0, '15:00'), color: '#fbbf24' },
        { title: 'Workshop', start: at(0, '16:00'), end: at(0, '17:30'), color: '#a78bfa' },
        { title: 'Release', start: day(2), color: '#f472b6' },
        { title: 'Offsite', start: day(4), end: day(7), color: '#34d399' },
        { title: 'Budget sync', start: at(5, '11:00'), end: at(5, '12:00'), color: '#fbbf24' },
        { title: 'Retro', start: at(9, '15:00'), end: at(9, '16:00'), color: '#a78bfa' },
        { title: 'Hackday', start: day(12), color: '#38bdf8' },
        { title: 'Training', start: day(15), end: day(17), color: '#fb7185' },
      ],
    }),
  );
  calendar.render();

  const apply = (name: Name) => {
    calendar.setOption('dateIncrement', STEPS[name]);
    stage.say(`dateIncrement: ${name}`);
  };
  const names = Object.keys(STEPS) as Name[];
  stage.select('dateIncrement', {
    options: names.map((value) => ({ value, label: value })),
    value: '1 day',
    onChange: apply,
  });
  if (stage.preview)
    stage.every(1500, (i) => {
      if (i % 3 === 0) apply(names[(i / 3) % names.length]!);
      else calendar.next();
    });

  return stage.dispose;
}
