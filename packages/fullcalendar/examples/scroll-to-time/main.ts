// Scroll To Time: jump the grid to a time of day
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The buttons call calendar.scrollToTime with a time of day.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      allDaySlot: false,
      scrollTime: '00:00',
      events: [
        { title: 'Standup', start: at(0, '09:00'), end: at(0, '09:30'), color: '#38bdf8' },
        { title: 'Lunch', start: at(0, '12:00'), end: at(0, '13:00'), color: '#34d399' },
        { title: 'Close', start: at(0, '21:00'), end: at(0, '22:00'), color: '#a78bfa' },
      ],
    }),
  );
  calendar.render();

  const stops: [string, string][] = [
    ['Morning', '08:00'],
    ['Lunch', '11:30'],
    ['Evening', '20:00'],
    ['Midnight', '00:00'],
  ];
  for (const [label, time] of stops)
    stage.button(label, {
      onClick: () => {
        calendar.scrollToTime(time);
        stage.say(`scrollToTime('${time}')`);
      },
    });
  if (stage.preview)
    stage.every(1700, (i) => {
      const [, time] = stops[i % stops.length]!;
      calendar.scrollToTime(time);
      stage.say(`scrollToTime('${time}')`);
    });

  return stage.dispose;
}
