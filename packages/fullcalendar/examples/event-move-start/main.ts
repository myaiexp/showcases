// Resize from the Start with moveStart
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Each click pulls the start edge by 30 minutes.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '07:00',
      slotMaxTime: '15:00',
      expandRows: true,
      events: [{ id: 'focus', title: 'Focus block', start: at(0, '10:00'), end: at(0, '12:00'), color: '#0ea5e9' }],
    }),
  );
  calendar.render();

  const focus = calendar.getEventById('focus')!;
  const pull = (mins: number) => {
    focus.moveStart({ minutes: mins });
    stage.say(`moveStart(${mins} min): starts ${focus.start!.toLocaleTimeString([], { timeStyle: 'short' })}`);
  };
  stage.button('Start -30 min', { onClick: () => pull(-30) });
  stage.button('Start +30 min', { onClick: () => pull(30) });
  if (stage.preview) stage.every(1300, (i) => pull(i % 8 < 4 ? -30 : 30));

  return stage.dispose;
}
