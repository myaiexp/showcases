// Reschedule with setDates: start, end and allDay change together
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Step the dentist appointment through three reschedules.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '17:00',
      expandRows: true,
      events: [{ id: 'dentist', title: 'Dentist', start: at(0, '10:00'), end: at(0, '11:00'), color: '#f43f5e' }],
    }),
  );
  calendar.render();

  const dentist = calendar.getEventById('dentist')!;
  let i = 0;
  const reschedule = () => {
    i = (i + 1) % 4;
    if (i === 1) {
      dentist.setDates(at(1, '14:00'), at(1, '15:30'));
      stage.say('setDates(start, end): tomorrow, 14:00 to 15:30');
    } else if (i === 2) {
      // allDay can be set in the same call
      dentist.setDates(day(2), day(4), { allDay: true });
      stage.say('setDates(start, end, { allDay: true }): two all-day days');
    } else if (i === 3) {
      dentist.setDates(at(3, '09:00'), null, { allDay: false });
      stage.say('setDates(start, null, { allDay: false }): end cleared');
    } else {
      dentist.setDates(at(0, '10:00'), at(0, '11:00'));
      stage.say('back to today, 10:00 to 11:00');
    }
  };
  stage.button('Reschedule', { onClick: reschedule });
  if (stage.preview) stage.every(1700, reschedule);

  return stage.dispose;
}
