// Availability Windows: drag a booking, it may only land inside the green bands
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'The booking snaps back unless it is wholly inside an availability band.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      expandRows: true,
      editable: true,
      allDaySlot: false,
      // dragged events must fit inside an event that shares this groupId
      eventConstraint: 'available',
      events: [
        { groupId: 'available', display: 'background', start: at(0, '09:00'), end: at(0, '12:00'), color: '#22c55e' },
        { groupId: 'available', display: 'background', start: at(1, '13:00'), end: at(1, '17:00'), color: '#22c55e' },
        { groupId: 'available', display: 'background', start: at(3, '10:00'), end: at(3, '15:00'), color: '#22c55e' },
        { id: 'booking', title: 'Booking', start: at(0, '10:00'), end: at(0, '11:00'), color: '#6366f1' },
      ],
      eventDrop: (i) => stage.log(`eventDrop: ${i.event.startStr.slice(5, 16)}`),
    }),
  );
  calendar.render();

  if (stage.preview) {
    const spots: [number, string, string][] = [
      [0, '10:00', '11:00'],
      [1, '14:00', '15:30'],
      [3, '11:00', '12:00'],
      [1, '13:00', '14:00'],
    ];
    const b = calendar.getEventById('booking')!;
    stage.every(1500, (i) => {
      const [d, from, to] = spots[i % spots.length]!;
      b.setDates(at(d, from), at(d, to));
      stage.say('eventConstraint: "available" (groupId)');
    });
  }

  return stage.dispose;
}
