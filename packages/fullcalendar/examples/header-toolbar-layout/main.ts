// Header Toolbar Layout: sections, groups and gaps
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import listPlugin from 'fullcalendar/list';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

// Each layout is a different headerToolbar value. A comma groups buttons, a space leaves a gap.
const LAYOUTS = {
  split: { start: 'prev,next today', center: 'title', end: 'dayGridMonth,timeGridWeek,listWeek' },
  stacked: { start: 'title', center: '', end: 'today prev,next' },
  centered: { start: '', center: 'prevYear,prev title next,nextYear', end: '' },
  views: { start: 'dayGridMonth,timeGridWeek,listWeek', center: '', end: 'title' },
  bare: false,
} as const;
type Layout = keyof typeof LAYOUTS;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick a layout: commas group buttons, spaces separate them.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin, timeGridPlugin, listPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: LAYOUTS.split,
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

  const apply = (name: Layout) => {
    calendar.setOption('headerToolbar', LAYOUTS[name]);
    stage.say(`headerToolbar: ${name}`);
  };
  stage.select('Layout', {
    options: (Object.keys(LAYOUTS) as Layout[]).map((value) => ({ value, label: value })),
    value: 'split',
    onChange: apply,
  });
  // A card has no controls, so it walks through the layouts itself.
  if (stage.preview) stage.every(2000, (i) => apply((Object.keys(LAYOUTS) as Layout[])[(i + 1) % 5]!));

  return stage.dispose;
}
