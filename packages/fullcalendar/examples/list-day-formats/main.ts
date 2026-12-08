// List Day Formats: both sides of the day heading
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import listPlugin from 'fullcalendar/list';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

const PAIRS = {
  'weekday | full date': [{ weekday: 'long' }, { month: 'long', day: 'numeric', year: 'numeric' }],
  'day number | weekday': [{ day: 'numeric' }, { weekday: 'short' }],
  'short date | none': [{ weekday: 'short', month: 'short', day: 'numeric' }, false],
  'none | numeric date': [false, { month: 'numeric', day: 'numeric' }],
} as const;
type Pair = keyof typeof PAIRS;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick a pair of formats for the day headings.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, listPlugin],
      initialView: 'listWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      listDayFormat: { weekday: 'long' },
      listDayAltFormat: { month: 'long', day: 'numeric', year: 'numeric' },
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

  const apply = (name: Pair) => {
    const [left, right] = PAIRS[name];
    calendar.setOption('listDayFormat', left);
    calendar.setOption('listDayAltFormat', right);
    stage.say(`listDayFormat | listDayAltFormat: ${name}`);
  };
  const names = Object.keys(PAIRS) as Pair[];
  stage.select('Day headings', {
    options: names.map((value) => ({ value, label: value })),
    value: names[0]!,
    onChange: apply,
  });
  if (stage.preview) stage.every(1700, (i) => apply(names[(i + 1) % names.length]!));

  return stage.dispose;
}
