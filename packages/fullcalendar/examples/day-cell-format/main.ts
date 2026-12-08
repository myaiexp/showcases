// Day Cell Format: dayCellFormat controls the date text in each DayGrid cell
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

const FORMATS = {
  numeric: { day: 'numeric' },
  '2-digit': { day: '2-digit' },
  'weekday and day': { weekday: 'short', day: 'numeric' },
  'month and day': { month: 'short', day: 'numeric' },
} as const;
type Name = keyof typeof FORMATS;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick a format for the number in each day cell.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      dayCellFormat: FORMATS.numeric,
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
    calendar.setOption('dayCellFormat', FORMATS[name]);
    stage.say(`dayCellFormat: ${name}`);
  };
  const names = Object.keys(FORMATS) as Name[];
  stage.select('dayCellFormat', {
    options: names.map((value) => ({ value, label: value })),
    value: 'numeric',
    onChange: apply,
  });
  if (stage.preview) stage.every(1700, (i) => apply(names[(i + 1) % names.length]!));

  return stage.dispose;
}
