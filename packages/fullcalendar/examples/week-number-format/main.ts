// Week Number Format: W6, W 6, 6 or Week 6
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

const FORMATS = {
  'narrow: W6': { fmt: { week: 'narrow' }, short: 'W', long: 'Week' },
  'short: W 6': { fmt: { week: 'short' }, short: 'W', long: 'Week' },
  'numeric: 6': { fmt: { week: 'numeric' }, short: 'W', long: 'Week' },
  'long: Sprint 6': { fmt: { week: 'long' }, short: 'W', long: 'Sprint' },
} as const;
type Name = keyof typeof FORMATS;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick how the week number is written in each row.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      weekNumbers: true,
      weekNumberFormat: FORMATS['narrow: W6'].fmt,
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
    const f = FORMATS[name];
    calendar.setOption('weekNumberFormat', f.fmt);
    calendar.setOption('weekTextShort', f.short);
    calendar.setOption('weekTextLong', f.long);
    stage.say(`weekNumberFormat ${JSON.stringify(f.fmt)}`);
  };
  const names = Object.keys(FORMATS) as Name[];
  stage.select('Format', {
    options: names.map((value) => ({ value, label: value })),
    value: names[0]!,
    onChange: apply,
  });
  if (stage.preview) stage.every(1700, (i) => apply(names[(i + 1) % names.length]!));

  return stage.dispose;
}
