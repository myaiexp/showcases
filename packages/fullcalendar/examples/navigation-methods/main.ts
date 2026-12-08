// Navigation Methods: every nav method as a button
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Each button is a call on the calendar object; the caption is getDate().',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: false,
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

  const calls: [string, () => void][] = [
    ['prev()', () => calendar.prev()],
    ['next()', () => calendar.next()],
    ['prevYear()', () => calendar.prevYear()],
    ['nextYear()', () => calendar.nextYear()],
    ['today()', () => calendar.today()],
    ['gotoDate(+45 days)', () => calendar.gotoDate(day(45))],
    ['incrementDate({ weeks: 6 })', () => calendar.incrementDate({ weeks: 6 })],
  ];
  const run = (label: string, fn: () => void) => {
    fn();
    stage.say(`${label} -> getDate() ${calendar.getDate().toDateString()}`);
  };
  for (const [label, fn] of calls) stage.button(label, { onClick: () => run(label, fn) });
  if (stage.preview) stage.every(1500, (i) => run(...calls[i % calls.length]!));

  return stage.dispose;
}
