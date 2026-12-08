// Expand Rows: slots stretch to fill the height
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Toggle expandRows: a short day either hugs the top or fills the calendar.',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: { start: 'prev,next', center: 'title', end: '' },
      slotMinTime: '09:00',
      slotMaxTime: '13:00',
      allDaySlot: false,
      expandRows: false,
      events: [
        { title: 'Intake interviews', start: at(0, '09:00'), end: at(0, '10:30'), color: '#38bdf8' },
        { title: 'Sync with ops', start: at(0, '11:00'), end: at(0, '11:30'), color: '#fbbf24' },
        { title: 'Retro prep', start: at(0, '12:00'), end: at(0, '13:00'), color: '#a78bfa' },
      ],
    }),
  );
  calendar.render();

  const apply = (on: boolean) => {
    calendar.setOption('expandRows', on);
    stage.say(`expandRows: ${on}`);
  };
  stage.toggle('expandRows', { checked: false, onChange: apply });
  if (stage.preview) stage.every(1800, (i) => apply(i % 2 === 0));

  return stage.dispose;
}
