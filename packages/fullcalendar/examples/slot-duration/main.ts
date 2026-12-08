// Slot Duration: how finely the day is divided
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const SIZES = ['00:15:00', '00:30:00', '01:00:00', '02:00:00'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick a slot size and watch the lines and labels change.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      allDaySlot: false,
      slotDuration: '00:30:00',
      events: [
        { title: 'Standup', start: at(0, '09:30'), end: at(0, '09:45'), color: '#38bdf8' },
        { title: 'Design review', start: at(0, '10:00'), end: at(0, '11:30'), color: '#a78bfa' },
        { title: 'Lunch', start: at(0, '12:00'), end: at(0, '13:00'), color: '#34d399' },
      ],
    }),
  );
  calendar.render();

  const apply = (v: string) => {
    calendar.setOption('slotDuration', v);
    stage.say(`slotDuration: '${v}'`);
  };
  stage.select('slotDuration', {
    options: SIZES.map((value) => ({ value, label: value.slice(0, 5) })),
    value: '00:30:00',
    onChange: apply,
  });
  if (stage.preview) stage.every(1700, (i) => apply(SIZES[(i + 1) % SIZES.length]!));

  return stage.dispose;
}
