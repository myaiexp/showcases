// Book a Slot: select free time inside opening hours, never over a taken slot
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/monarch/theme.css';
import green from 'fullcalendar/themes/monarch/palettes/green.css?inline';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Drag down a free column to book that time.' });
  stage.palette(green);
  const mon = weekday(1);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: 'today' },
      weekends: false,
      allDaySlot: false,
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      expandRows: true,
      // The clinic is open 9–17, with a long Thursday.
      businessHours: [
        { daysOfWeek: [1, 2, 3, 5], startTime: '09:00', endTime: '17:00' },
        { daysOfWeek: [4], startTime: '09:00', endTime: '18:00' },
      ],
      selectable: true,
      selectMirror: true,
      selectConstraint: 'businessHours',
      selectOverlap: false,
      events: [
        { title: 'Taken', start: at(mon, '09:00'), end: at(mon, '11:00'), color: '#64748b' },
        { title: 'Taken', start: at(mon + 1, '13:00'), end: at(mon + 1, '14:30'), color: '#64748b' },
        { title: 'Taken', start: at(mon + 2, '10:00'), end: at(mon + 2, '12:00'), color: '#64748b' },
        { title: 'Taken', start: at(mon + 3, '15:00'), end: at(mon + 3, '17:30'), color: '#64748b' },
        { title: 'Taken', start: at(mon + 4, '09:30'), end: at(mon + 4, '10:30'), color: '#64748b' },
      ],
      // A finished selection becomes a booking; unselect() clears the highlight.
      select: (info) => {
        calendar.addEvent({ title: 'Your booking', start: info.start, end: info.end });
        calendar.unselect();
        stage.log(`select: ${info.startStr} → ${info.endStr}`);
      },
    }),
  );
  calendar.render();

  // A card picks free slots through calendar.select(), which runs the same select handler.
  if (stage.preview) {
    const picks: [number, string, string][] = [
      [0, '13:00', '14:00'],
      [1, '09:30', '11:00'],
      [2, '14:00', '15:30'],
      [3, '10:00', '11:00'],
      [4, '13:00', '15:00'],
    ];
    stage.every(1600, (i) => {
      const n = i % (picks.length + 1);
      if (n === picks.length) {
        for (const e of calendar.getEvents()) if (e.title === 'Your booking') e.remove();
        return;
      }
      const [d, from, to] = picks[n]!;
      calendar.select(at(mon + d, from), at(mon + d, to));
    });
  }

  return stage.dispose;
}
