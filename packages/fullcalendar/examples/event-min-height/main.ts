// Event Minimum Height: keep tiny events readable
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Drag the slider: the 5-minute reminders grow from slivers to readable blocks.',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      slotMinTime: '09:00',
      slotMaxTime: '14:00',
      allDaySlot: false,
      eventMinHeight: 15,
      events: [
        { title: 'Reminder: standup', start: at(0, '09:30'), end: at(0, '09:35'), color: '#fbbf24' },
        { title: 'Quick call', start: at(0, '10:15'), end: at(0, '10:25'), color: '#38bdf8' },
        { title: 'Ping Aino', start: at(0, '11:00'), end: at(0, '11:05'), color: '#f472b6' },
        { title: 'Workshop', start: at(0, '12:00'), end: at(0, '13:30'), color: '#a78bfa' },
      ],
    }),
  );
  calendar.render();

  const apply = (px: number) => {
    calendar.setOption('eventMinHeight', px);
    stage.say(`eventMinHeight: ${px}`);
  };
  stage.slider('eventMinHeight', { min: 2, max: 40, step: 1, value: 15, onInput: apply });
  if (stage.preview) stage.every(1500, (i) => apply([4, 15, 30, 15][i % 4]!));

  return stage.dispose;
}
