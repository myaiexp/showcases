// Select and Unselect Methods: select and unselect from code
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The buttons select ranges through the API, with no mouse involved.' });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      selectable: true,
      selectMirror: true,
      select: (info) => stage.log(`select: ${info.startStr} to ${info.endStr}`),
      unselect: () => stage.log('unselect'),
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

  const calls: [string, () => void][] = [
    ['select(start, end)', () => calendar.select(at(mon + 1, '09:00'), at(mon + 1, '11:00'))],
    ['select({ start, end })', () => calendar.select({ start: at(mon + 3, '13:00'), end: at(mon + 3, '14:30') })],
    ['select({ allDay })', () => calendar.select({ start: day(mon + 2), end: day(mon + 4), allDay: true })],
    ['unselect()', () => calendar.unselect()],
  ];
  for (const [label, fn] of calls)
    stage.button(label, {
      onClick: () => {
        fn();
        stage.say(label);
      },
    });
  if (stage.preview)
    stage.every(1500, (i) => {
      const [label, fn] = calls[i % calls.length]!;
      fn();
      stage.say(label);
    });

  return stage.dispose;
}
