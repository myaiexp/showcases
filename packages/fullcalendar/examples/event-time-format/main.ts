// Event Time Text: a 24-hour clock, optional end times and no times at all
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const FORMATS = [
  { label: '9:00 (default)', value: { hour: 'numeric', minute: '2-digit', meridiem: false } },
  { label: '09:00 24h', value: { hour: '2-digit', minute: '2-digit', hour12: false } },
  { label: '9:00 AM', value: { hour: 'numeric', minute: '2-digit', meridiem: 'short' } },
] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Change the format, hide the times, or show end times.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '17:00',
      expandRows: true,
      eventTimeFormat: FORMATS[0].value,
      displayEventTime: true,
      displayEventEnd: true,
      events: [
        { title: 'Breakfast meeting', start: at(0, '08:30'), end: at(0, '09:45'), color: '#f97316' },
        { title: 'Deep work', start: at(0, '10:00'), end: at(0, '12:30'), color: '#6366f1' },
        { title: 'Customer call', start: at(0, '14:15'), end: at(0, '15:00'), color: '#14b8a6' },
      ],
    }),
  );
  calendar.render();

  const format = (i: number) => {
    calendar.setOption('eventTimeFormat', FORMATS[i]!.value);
    stage.say(`eventTimeFormat: ${FORMATS[i]!.label}`);
  };
  stage.select('eventTimeFormat', { options: FORMATS.map((f, i) => ({ value: i, label: f.label })), onChange: format });
  stage.toggle('displayEventTime', { checked: true, onChange: (v) => calendar.setOption('displayEventTime', v) });
  stage.toggle('displayEventEnd', { checked: true, onChange: (v) => calendar.setOption('displayEventEnd', v) });
  if (stage.preview) {
    stage.every(1800, (i) => {
      if (i % 4 === 3) {
        calendar.setOption('displayEventTime', false);
        stage.say('displayEventTime: false');
      } else {
        calendar.setOption('displayEventTime', true);
        calendar.setOption('displayEventEnd', i % 4 !== 0);
        format(i % 3);
      }
    });
  }

  return stage.dispose;
}
