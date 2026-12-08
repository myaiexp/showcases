// Select Overlap: selections avoid booked slots
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Drag across a booked slot: the selection refuses. Free background blocks do not count.',
  });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      selectable: true,
      selectMirror: true,
      // Called for every event the selection touches; true lets it through.
      selectOverlap: (event) => event.display === 'background',
      events: [
        {
          title: 'Open desk hours',
          start: at(mon + 1, '08:00'),
          end: at(mon + 1, '18:00'),
          display: 'background',
          color: '#34d399',
        },
        { title: 'Booked: Aino', start: at(mon + 1, '10:00'), end: at(mon + 1, '11:30'), color: '#fb7185' },
        { title: 'Booked: Matti', start: at(mon + 2, '13:00'), end: at(mon + 2, '15:00'), color: '#fb7185' },
        { title: 'Booked: Sara', start: at(mon + 3, '09:00'), end: at(mon + 3, '10:00'), color: '#fb7185' },
      ],
    }),
  );
  calendar.render();

  if (stage.preview)
    stage.every(1800, (i) => {
      calendar.select(at(mon + 1 + (i % 3), '11:30'), at(mon + 1 + (i % 3), '13:00'));
      stage.say('select() in the free gap');
    });

  return stage.dispose;
}
