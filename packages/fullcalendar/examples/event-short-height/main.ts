// Event Short Height: one-line style for short events
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Raise the threshold: more of the events switch to one-line layout.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      slotMinTime: '09:00',
      slotMaxTime: '15:00',
      allDaySlot: false,
      eventShortHeight: 30,
      events: [
        { title: 'Stretch', start: at(0, '09:15'), end: at(0, '09:30'), color: '#34d399' },
        { title: 'Code review', start: at(0, '10:00'), end: at(0, '10:45'), color: '#38bdf8' },
        { title: 'Coffee chat', start: at(0, '11:30'), end: at(0, '12:00'), color: '#fbbf24' },
        { title: 'Planning', start: at(0, '12:30'), end: at(0, '14:30'), color: '#a78bfa' },
      ],
    }),
  );
  calendar.render();

  const apply = (px: number) => {
    calendar.setOption('eventShortHeight', px);
    stage.say(`eventShortHeight: ${px}`);
  };
  stage.slider('eventShortHeight', { min: 10, max: 150, step: 5, value: 30, onInput: apply });
  if (stage.preview) stage.every(1600, (i) => apply([30, 70, 130, 30][i % 4]!));

  return stage.dispose;
}
