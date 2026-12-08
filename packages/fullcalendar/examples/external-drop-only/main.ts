// Drop Without Creating an Event
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import interactionPlugin, { Draggable } from 'fullcalendar/interaction';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';
import './style.css';

const TASKS = ['Send invoice', 'Renew domain', 'File taxes', 'Book flights'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Drop a task on a day. Nothing is added to the calendar; the task remembers its date.',
  });

  const list = stage.aside(stage.preview ? 150 : 190);
  for (const task of TASKS) {
    const chip = document.createElement('div');
    chip.className = 'task';
    chip.textContent = task;
    list.append(chip);
  }
  // create: false → drop fires, eventReceive does not, and no event appears
  stage.own(
    new Draggable(list, { itemSelector: '.task', eventData: (chip) => ({ title: chip.textContent, create: false }) }),
  );

  const stamp = (chip: HTMLElement, dateStr: string) => {
    chip.textContent = `${chip.textContent!.split(' → ')[0]} → ${dateStr}`;
    chip.classList.add('placed');
  };

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin, interactionPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      drop: (info) => {
        stamp(info.draggedEl, info.dateStr);
        stage.log(`drop: ${info.draggedEl.textContent} (allDay ${info.allDay})`);
      },
      eventReceive: () => stage.log('eventReceive (never fires with create: false)'),
    }),
  );
  calendar.render();

  if (stage.preview) {
    const chips = [...list.querySelectorAll<HTMLElement>('.task')];
    stage.every(1400, (i) => {
      const chip = chips[i % chips.length]!;
      if (i % (chips.length * 2) === 0)
        chips.forEach((c) => {
          c.textContent = c.textContent!.split(' → ')[0]!;
          c.classList.remove('placed');
        });
      stamp(chip, day(i % 12));
    });
  }

  return stage.dispose;
}
