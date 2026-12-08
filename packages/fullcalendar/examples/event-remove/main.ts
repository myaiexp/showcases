// Remove Events with remove
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Cancel the next meeting, then undo it.' });
  let undo: (() => void) | null = null;

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [
        { title: 'Standup', start: at(0, '09:00') },
        { title: 'Budget review', start: at(1, '11:00') },
        { title: 'Retro', start: at(2, '15:00') },
        { title: 'Offsite dinner', start: at(3, '18:30') },
      ],
      // revert() re-adds what was removed
      eventRemove: (info) => {
        undo = info.revert;
        stage.say(`eventRemove: ${info.event.title}`);
        stage.log(`eventRemove: ${info.event.title}`);
      },
    }),
  );
  calendar.render();

  const cancel = () => calendar.getEvents()[0]?.remove();
  const restore = () => {
    undo?.();
    undo = null;
  };
  stage.button('Cancel next meeting', { onClick: cancel });
  stage.button('Undo', { onClick: restore });
  if (stage.preview) stage.every(1500, (i) => (i % 2 === 1 ? restore() : cancel()));

  return stage.dispose;
}
