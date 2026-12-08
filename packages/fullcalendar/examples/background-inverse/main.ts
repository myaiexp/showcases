// Inverse Background: shade all the time outside opening hours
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
    hint: 'Everything outside the open window is shaded. Drag the appointment: it must stay inside.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '07:00',
      slotMaxTime: '19:00',
      slotDuration: '01:00',
      expandRows: true,
      editable: true,
      eventConstraint: 'open',
      events: [
        // events that share a groupId act as one: today and tomorrow, 09:00 to 17:00
        {
          groupId: 'open',
          display: 'inverse-background',
          start: at(0, '09:00'),
          end: at(0, '17:00'),
          color: '#64748b',
        },
        {
          groupId: 'open',
          display: 'inverse-background',
          start: at(1, '09:00'),
          end: at(1, '17:00'),
          color: '#64748b',
        },
        { title: 'Appointment', start: at(0, '10:00'), end: at(0, '11:00'), color: '#14b8a6' },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) {
    const appt = calendar.getEvents().find((e) => e.title === 'Appointment')!;
    stage.every(1500, (i) => {
      appt.setDates(
        at(i % 2, `${String(10 + (i % 4) * 2).padStart(2, '0')}:00`),
        at(i % 2, `${String(11 + (i % 4) * 2).padStart(2, '0')}:00`),
      );
      stage.say('inverse-background + eventConstraint');
    });
  }

  return stage.dispose;
}
