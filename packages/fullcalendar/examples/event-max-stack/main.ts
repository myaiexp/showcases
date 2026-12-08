// Stack Limit in a Time Grid: five simultaneous events, at most N side by side
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const TALKS = ['Intro', 'Rust', 'CSS', 'Data', 'AI'];
const COLORS = ['#f43f5e', '#f97316', '#10b981', '#3b82f6', '#a855f7'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click the grey "more" block to see the hidden events.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '09:00',
      slotMaxTime: '14:00',
      expandRows: true,
      eventMaxStack: 3,
      events: TALKS.map((title, i) => ({
        title: `${title} track`,
        start: at(0, '10:00'),
        end: at(0, i % 2 ? '12:00' : '11:30'),
        color: COLORS[i],
      })),
    }),
  );
  calendar.render();

  const apply = (n: number) => {
    // 5 is as many as exist, so nothing is hidden
    calendar.setOption('eventMaxStack', n >= 5 ? undefined : n);
    stage.say(`eventMaxStack: ${n >= 5 ? 'null (all)' : n}`);
  };
  stage.slider('eventMaxStack', { min: 1, max: 5, step: 1, value: 3, onInput: apply });
  if (stage.preview) stage.every(1500, (i) => apply(1 + (i % 5)));

  return stage.dispose;
}
