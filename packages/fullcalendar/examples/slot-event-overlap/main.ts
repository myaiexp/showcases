// Slot Event Overlap: overlap or side by side
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Toggle slotEventOverlap: overlapping bookings either stack over each other or sit side by side.',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      slotMinTime: '09:00',
      slotMaxTime: '15:00',
      allDaySlot: false,
      slotEventOverlap: true,
      events: [
        { title: 'Room A: design', start: at(0, '09:30'), end: at(0, '11:30'), color: '#a78bfa' },
        { title: 'Room B: sales', start: at(0, '10:00'), end: at(0, '12:00'), color: '#fbbf24' },
        { title: 'Room C: 1:1', start: at(0, '10:30'), end: at(0, '11:00'), color: '#34d399' },
        { title: 'Lunch', start: at(0, '12:30'), end: at(0, '13:30'), color: '#38bdf8' },
      ],
    }),
  );
  calendar.render();

  const apply = (on: boolean) => {
    calendar.setOption('slotEventOverlap', on);
    stage.say(`slotEventOverlap: ${on}`);
  };
  stage.toggle('slotEventOverlap', { checked: true, onChange: apply });
  if (stage.preview) stage.every(1800, (i) => apply(i % 2 === 1));

  return stage.dispose;
}
