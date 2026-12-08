// Resize from the End with moveEnd: a meeting that keeps overrunning
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Each click lets the meeting run 15 minutes over.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '09:00',
      slotMaxTime: '15:00',
      expandRows: true,
      events: [{ id: 'planning', title: 'Planning', start: at(0, '10:00'), end: at(0, '11:00'), color: '#f97316' }],
    }),
  );
  calendar.render();

  const planning = calendar.getEventById('planning')!;
  const over = (mins: number) => {
    planning.moveEnd({ minutes: mins });
    stage.say(`moveEnd(${mins} min): ends ${planning.end!.toLocaleTimeString([], { timeStyle: 'short' })}`);
  };
  stage.button('Overrun +15 min', { onClick: () => over(15) });
  stage.button('Wrap up -15 min', { onClick: () => over(-15) });
  if (stage.preview) stage.every(1300, (i) => over(i % 10 < 6 ? 15 : -15));

  return stage.dispose;
}
