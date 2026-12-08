// Date Format Options: recipes of format flags
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

const RECIPES = {
  'US 12-hour': {
    title: { month: 'long', year: 'numeric', day: 'numeric' },
    header: { weekday: 'short', month: 'numeric', day: 'numeric', omitCommas: true },
    time: { hour: 'numeric', minute: '2-digit', meridiem: 'short', omitZeroMinute: true },
  },
  '24-hour': {
    title: { month: 'short', day: 'numeric', year: 'numeric' },
    header: { weekday: 'short', day: '2-digit' },
    time: { hour: '2-digit', minute: '2-digit', hour12: false },
  },
  'week number': {
    title: { week: 'long' },
    header: { weekday: 'long' },
    time: { hour: 'numeric', meridiem: 'narrow', omitZeroMinute: true },
  },
  compact: {
    title: { month: 'numeric', year: '2-digit' },
    header: { weekday: 'narrow' },
    time: { hour: 'numeric', minute: '2-digit', meridiem: 'lowercase' },
  },
} as const;
type Name = keyof typeof RECIPES;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Recipes mix hour12, meridiem, omitZeroMinute, weekday and week flags.' });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      titleFormat: RECIPES['US 12-hour'].title,
      dayHeaderFormat: RECIPES['US 12-hour'].header,
      eventTimeFormat: RECIPES['US 12-hour'].time,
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
    const r = RECIPES[name];
    calendar.setOption('titleFormat', r.title);
    calendar.setOption('dayHeaderFormat', r.header);
    calendar.setOption('eventTimeFormat', r.time);
    stage.say(`recipe: ${name}`);
  };
  const names = Object.keys(RECIPES) as Name[];
  stage.select('Recipe', {
    options: names.map((value) => ({ value, label: value })),
    value: names[0]!,
    onChange: apply,
  });
  if (stage.preview) stage.every(1800, (i) => apply(names[(i + 1) % names.length]!));

  return stage.dispose;
}
