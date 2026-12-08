// Drag Feel: three sliders for how dragging starts, bounces back and scrolls
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    height: 520,
    hint: 'Drop the meeting outside office hours to see it slide back. The calendar scrolls, so drag near its edge.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '00:00',
      slotMaxTime: '24:00',
      scrollTime: '08:00:00',
      editable: true,
      businessHours: { daysOfWeek: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '17:00' },
      // a drop outside business hours is refused, and dragRevertDuration times the bounce back
      eventConstraint: 'businessHours',
      eventDragMinDistance: 5,
      dragRevertDuration: 500,
      dragScroll: true,
      events: [
        { id: 'm', title: 'Office-hours meeting', start: at(1, '10:00'), end: at(1, '11:30'), color: '#2563eb' },
      ],
      eventDragStart: () => stage.log('eventDragStart (after the minimum distance)'),
      eventDragStop: () => stage.log('eventDragStop'),
    }),
  );
  calendar.render();

  stage.slider('eventDragMinDistance', {
    min: 0,
    max: 40,
    step: 1,
    value: 5,
    onInput: (v) => calendar.setOption('eventDragMinDistance', v),
  });
  stage.slider('dragRevertDuration', {
    min: 0,
    max: 2000,
    step: 100,
    value: 500,
    format: (v) => `${v} ms`,
    onInput: (v) => calendar.setOption('dragRevertDuration', v),
  });
  stage.toggle('dragScroll', { checked: true, onChange: (v) => calendar.setOption('dragScroll', v) });

  // A card shows the event moving only inside the window the constraint allows.
  if (stage.preview) {
    const m = calendar.getEventById('m')!;
    stage.every(1500, (i) => {
      m.moveDates({ hours: i % 4 < 2 ? 2 : -2 });
      stage.say('eventConstraint: businessHours');
    });
  }

  return stage.dispose;
}
