// Week Number Calculation: local, ISO or custom week numbers
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

const METHODS = ['local', 'ISO', 'since Jan 1'] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Compare local, ISO and a function that counts from the first of the year.',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      weekNumbers: true,
      weekNumberCalculation: 'local',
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

  const apply = (m: (typeof METHODS)[number]) => {
    if (m === 'since Jan 1') {
      // A function gets a Date and returns an integer.
      calendar.setOption(
        'weekNumberCalculation',
        (date: Date) =>
          Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 1).getTime()) / (7 * 86400000)) + 1,
      );
    } else calendar.setOption('weekNumberCalculation', m);
    stage.say(`weekNumberCalculation: ${m}`);
  };
  stage.select('weekNumberCalculation', {
    options: METHODS.map((value) => ({ value, label: value })),
    value: 'local',
    onChange: apply,
  });
  if (stage.preview) stage.every(1700, (i) => apply(METHODS[(i + 1) % METHODS.length]!));

  return stage.dispose;
}
