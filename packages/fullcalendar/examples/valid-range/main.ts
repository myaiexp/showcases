// Valid Range: limit navigation and drops
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, monthDay } from '../../shared/dates.ts';

const RANGES = {
  'this month': () => ({ start: monthDay(1), end: monthDay(1, 1) }),
  'from today (open end)': () => ({ start: day(0) }),
  'up to today (open start)': () => ({ end: day(1) }),
} as const;
type Name = keyof typeof RANGES | 'function: today to +30 days';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Pick a range and page: the arrows disable at the edges and outside dates are greyed.',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      validRange: RANGES['this month'](),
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
    // A function receives today's date and returns the range.
    if (name === 'function: today to +30 days')
      calendar.setOption('validRange', (today) => ({ start: today, end: new Date(today.getTime() + 30 * 86400000) }));
    else calendar.setOption('validRange', RANGES[name]());
    stage.say(`validRange: ${name}`);
  };
  const names: Name[] = [...(Object.keys(RANGES) as Name[]), 'function: today to +30 days'];
  stage.select('validRange', {
    options: names.map((value) => ({ value, label: value })),
    value: names[0]!,
    onChange: apply,
  });
  if (stage.preview)
    stage.every(1700, (i) => {
      if (i % 2) calendar.next();
      else apply(names[(i / 2) % names.length]!);
    });

  return stage.dispose;
}
