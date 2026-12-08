// Slot Minimum Height: packed or roomy time slots
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Drag the slider: slots grow taller and the day scrolls.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      slotDuration: '00:15:00',
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      scrollTime: '08:00',
      slotMinHeight: 12,
      events: [
        { title: 'Intake', start: at(0, '09:00'), end: at(0, '09:45'), color: '#38bdf8' },
        { title: 'Follow-up', start: at(0, '10:15'), end: at(0, '10:30'), color: '#fbbf24' },
        { title: 'Consult', start: at(0, '11:00'), end: at(0, '12:00'), color: '#a78bfa' },
      ],
    }),
  );
  calendar.render();

  const apply = (px: number) => {
    calendar.setOption('slotMinHeight', px);
    stage.say(`slotMinHeight: ${px}`);
  };
  stage.slider('slotMinHeight', { min: 8, max: 48, step: 2, value: 12, onInput: apply });
  if (stage.preview) stage.every(1500, (i) => apply([12, 24, 40, 12][i % 4]!));

  return stage.dispose;
}
