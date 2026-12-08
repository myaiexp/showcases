// Dragging Between All-Day and Timed
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Drag the Offsite between the all-day row and the hour grid.' });
  let keep = false;

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '17:00',
      expandRows: true,
      editable: true,
      allDayMaintainDuration: false,
      events: [
        { id: 'trip', title: 'Offsite', start: at(1, '09:00'), end: at(1, '12:00'), color: '#f97316' },
        { title: 'Holiday', start: day(3), end: day(5), allDay: true, color: '#22c55e' },
      ],
      eventDrop: (i) =>
        stage.log(`eventDrop: allDay ${i.event.allDay}, ${i.event.startStr} → ${i.event.endStr || 'no end'}`),
    }),
  );
  calendar.render();

  const apply = (v: boolean) => {
    keep = v;
    calendar.setOption('allDayMaintainDuration', v);
    stage.say(`allDayMaintainDuration: ${v}`);
  };
  stage.toggle('allDayMaintainDuration', { checked: false, onChange: apply });
  // A card flips the event with setAllDay, whose maintainDuration works like the option.
  if (stage.preview) {
    const trip = calendar.getEventById('trip')!;
    stage.every(1700, (i) => {
      if (i % 4 === 0) apply(!keep);
      trip.setAllDay(!trip.allDay, { maintainDuration: keep });
    });
  }

  return stage.dispose;
}
