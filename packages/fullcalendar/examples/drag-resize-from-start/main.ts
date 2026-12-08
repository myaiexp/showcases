// Resize from the Start Edge: both edges of an event get handles
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const mins = (ms: number) => Math.round(ms / 60000);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Grab the top or the bottom edge of the event.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      editable: true,
      eventResizableFromStart: true,
      events: [
        { id: 'block', title: 'Writing block', start: at(1, '10:00'), end: at(1, '12:00'), color: '#0ea5e9' },
        { title: 'Standup', start: at(3, '09:00'), end: at(3, '09:30'), color: '#f59e0b' },
      ],
      eventResize: (i) =>
        stage.log(
          `eventResize: start moved ${mins(i.startDelta.milliseconds)} min, end moved ${mins(i.endDelta.milliseconds)} min`,
        ),
    }),
  );
  calendar.render();

  // The card moves each edge through the API: moveStart for the top, moveEnd for the bottom.
  if (stage.preview) {
    const block = calendar.getEventById('block')!;
    stage.every(1400, (i) => {
      const step = i % 4;
      if (step === 0) block.moveStart({ minutes: -60 });
      else if (step === 1) block.moveEnd({ minutes: 60 });
      else if (step === 2) block.moveStart({ minutes: 60 });
      else block.moveEnd({ minutes: -60 });
      stage.say(['top edge up', 'bottom edge down', 'top edge down', 'bottom edge up'][step]!);
    });
  }

  return stage.dispose;
}
