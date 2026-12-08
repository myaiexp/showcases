// Drag and Resize Handlers: every callback logged in the order it fires
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Drag the event, then stretch its bottom edge, and read the log from the bottom up.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '17:00',
      expandRows: true,
      // editable needs the interaction plugin
      editable: true,
      events: [
        { id: 'w', title: 'Workshop', start: at(1, '10:00'), end: at(1, '12:00'), color: '#6366f1' },
        { title: 'Lunch talk', start: at(2, '12:00'), end: at(2, '13:00'), color: '#10b981' },
      ],
      eventDragStart: (i) => stage.log(`eventDragStart: ${i.event.title}`),
      eventDragStop: (i) => stage.log(`eventDragStop: ${i.event.title} (still at ${i.event.startStr.slice(11, 16)})`),
      eventDrop: (i) => stage.log(`eventDrop: ${i.event.title} now ${i.event.startStr.slice(5, 16)}`),
      eventResizeStart: (i) => stage.log(`eventResizeStart: ${i.event.title}`),
      eventResizeStop: (i) => stage.log(`eventResizeStop: ${i.event.title}`),
      eventResize: (i) => stage.log(`eventResize: ${i.event.title} ends ${i.event.endStr.slice(11, 16)}`),
      // fires last for either, and for API changes too
      eventChange: (i) =>
        stage.log(`eventChange: ${i.oldEvent.startStr.slice(11, 16)} → ${i.event.startStr.slice(11, 16)}`),
    }),
  );
  calendar.render();

  // A card cannot drag: the same changes through the API stand in for a move and a resize.
  if (stage.preview) {
    const w = calendar.getEventById('w')!;
    stage.every(1500, (i) => {
      const step = i % 4;
      if (step === 0) w.moveDates({ days: 1 });
      else if (step === 1) w.moveEnd({ minutes: 60 });
      else if (step === 2) w.moveDates({ hours: 2 });
      else w.setDates(at(1, '10:00'), at(1, '12:00'));
      stage.say(['moved a day', 'resized: +1 h', 'moved 2 h later', 'back to start'][step]!);
    });
  }

  return stage.dispose;
}
