// Year Planner: twelve months of sprints, holidays and trips in one multi-month grid
import { Calendar, type EventInput } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import multiMonthPlugin from 'fullcalendar/multimonth';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const year = new Date().getFullYear();
const iso = (month: number, date: number): string =>
  new Date(Date.UTC(year, month, date)).toISOString().slice(0, 10);

// Two-week sprints all year in alternating colours: twelve days of work, then the next one.
const sprints: EventInput[] = Array.from({ length: 26 }, (_, i) => ({
  title: `Sprint ${i + 1}`,
  start: iso(0, 5 + i * 14),
  end: iso(0, 5 + i * 14 + 12),
  color: i % 2 ? '#6366f1' : '#818cf8',
}));

const plans: EventInput[] = [
  { title: 'New Year', start: iso(0, 1), color: '#f43f5e' },
  { title: 'Ski trip', start: iso(1, 16), end: iso(1, 23), color: '#0ea5e9' },
  { title: 'Launch', start: iso(3, 22), color: '#f59e0b' },
  { title: 'Midsummer', start: iso(5, 19), end: iso(5, 22), color: '#f43f5e' },
  { title: 'Summer holiday', start: iso(6, 6), end: iso(6, 27), color: '#10b981' },
  { title: 'Conference', start: iso(8, 15), end: iso(8, 18), color: '#f59e0b' },
  { title: 'Autumn break', start: iso(9, 19), end: iso(9, 24), color: '#10b981' },
  { title: 'Year review', start: iso(11, 9), color: '#f59e0b' },
  { title: 'Holidays', start: iso(11, 23), end: iso(11, 31), color: '#f43f5e' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 640 });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, multiMonthPlugin],
      // A custom view: the same multi-month grid, four months long.
      views: { multiMonthFour: { type: 'multiMonth', duration: { months: 4 } } },
      // v7 labels a custom view's toolbar button through the buttons map.
      buttons: { multiMonthFour: { text: '4 months' } },
      initialView: stage.preview ? 'multiMonthFour' : 'multiMonthYear',
      initialDate: iso(0, 1),
      // Four months to a row, each allowed down to 120px wide before the grid wraps.
      multiMonthMaxColumns: 4,
      singleMonthMinWidth: 120,
      headerToolbar: { left: 'prev,next', center: 'title', right: 'multiMonthYear,multiMonthFour' },
      events: [...sprints, ...plans],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(2600, (i) => (i % 3 === 2 ? calendar.gotoDate(iso(0, 1)) : calendar.next()));

  return stage.dispose;
}
