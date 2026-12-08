// Calendar Anatomy: outline one part of the grid at a time through its class-name prop
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';
import './style.css';

// Each prop's name is the part's name plus "Class" (see the Render Hook Index).
const PARTS = [
  'toolbarClass',
  'tableHeaderClass',
  'dayHeaderClass',
  'allDayHeaderClass',
  'slotHeaderClass',
  'slotLaneClass',
  'dayLaneClass',
  'columnEventClass',
  'rowEventClass',
  'viewClass',
] as const;
type Part = (typeof PARTS)[number];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const mon = weekday(1);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: 'today' },
      weekends: false,
      slotMinTime: '09:00',
      slotMaxTime: '15:00',
      expandRows: true,
      events: [
        { title: 'Column event', start: at(mon + 1, '10:00'), end: at(mon + 1, '12:00') },
        { title: 'Another', start: at(mon + 3, '11:00'), end: at(mon + 3, '13:30') },
        { title: 'Row event (all-day)', start: day(mon + 2), end: day(mon + 4) },
      ],
    }),
  );
  calendar.render();

  let current: Part | null = null;
  const highlight = (part: Part): void => {
    // Clear the previous part's class, then give the chosen one an outline.
    if (current) calendar.setOption(current, '');
    calendar.setOption(part, 'anatomy-hl');
    current = part;
    stage.say(`${part}: 'anatomy-hl'`);
  };
  highlight('dayHeaderClass');
  stage.select('Part', {
    options: PARTS.map((p) => ({ label: p, value: p })),
    value: 'dayHeaderClass',
    onChange: highlight,
  });

  if (stage.preview) stage.every(1500, (i) => highlight(PARTS[i % PARTS.length]!));

  return stage.dispose;
}
