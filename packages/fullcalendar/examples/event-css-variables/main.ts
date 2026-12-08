// Event Colour CSS Variables
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

const COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The stylesheet reads each event’s own colour from a CSS variable.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      events: COLORS.map((color, i) => ({
        title: ['Planning', 'Interview', 'Pairing', 'Retro', 'Demo'][i],
        start: at(i, `${String(9 + (i % 3)).padStart(2, '0')}:00`),
        end: at(i, `${String(10 + (i % 3)).padStart(2, '0')}:30`),
        color,
      })),
      // classes only: the colour logic lives in style.css
      blockEventClass: 'tint',
      blockEventInnerClass: 'tint-inner',
    }),
  );
  calendar.render();
  stage.say('var(--fc-event-color) in CSS');

  return stage.dispose;
}
