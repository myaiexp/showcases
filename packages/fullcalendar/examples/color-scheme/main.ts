// Light and Dark: the same calendar with colorScheme 'light' and 'dark'
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, weekday } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const mon = weekday(1);
  const events = [
    { title: 'Yoga', start: at(mon, '08:00'), end: at(mon, '09:00') },
    { title: 'Focus block', start: at(mon + 1, '10:00'), end: at(mon + 1, '12:00') },
    { title: 'Lunch', start: at(mon + 2, '12:00'), end: at(mon + 2, '13:00') },
  ];

  // Two halves of the stage, one calendar each.
  const pair = document.createElement('div');
  pair.className = 'pair';
  const left = document.createElement('div');
  const right = document.createElement('div');
  pair.append(left, right);
  stage.root.append(pair);

  for (const [host, colorScheme] of [
    [left, 'light'],
    [right, 'dark'],
  ] as const) {
    stage
      .own(
        new Calendar(host, {
          ...stage.options,
          colorScheme,
          plugins: [monarchTheme, timeGridPlugin],
          initialView: 'timeGridWeek',
          headerToolbar: { left: '', center: 'title', right: '' },
          titleFormat: { month: 'short', day: 'numeric' },
          weekends: false,
          slotMinTime: '07:00',
          slotMaxTime: '14:00',
          expandRows: true,
          events,
        }),
      )
      .render();
  }
  stage.say("colorScheme: 'light' · colorScheme: 'dark'");

  return stage.dispose;
}
