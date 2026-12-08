// Attach and Detach Handlers: calendar.on() and calendar.off() with the same function
import { Calendar, type DateClickInfo } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'With the handler on, click a day to add a note to it.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      // dateClick needs the interaction plugin.
      plugins: [monarchTheme, dayGridPlugin, interactionPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      // A handler given as an option: always on.
      eventAdd: (info) => stage.log(`eventAdd: ${info.event.title} on ${info.event.startStr}`),
    }),
  );
  calendar.render();

  // The handler to attach and detach: off() needs this same function object.
  let notes = 0;
  function addNote(info: DateClickInfo): void {
    calendar.addEvent({ title: `Note ${++notes}`, start: info.dateStr, allDay: true });
  }

  let attached = false;
  const setAttached = (on: boolean): void => {
    if (on === attached) return;
    attached = on;
    if (on) calendar.on('dateClick', addNote);
    else calendar.off('dateClick', addNote);
    stage.say(on ? "calendar.on('dateClick', addNote)" : "calendar.off('dateClick', addNote)");
  };
  setAttached(true);
  stage.toggle('dateClick handler', { checked: true, onChange: setAttached });

  // A card cannot click: it adds notes while "attached", then detaches and pauses.
  if (stage.preview) {
    stage.every(1200, (i) => {
      const n = i % 8;
      if (n === 0) setAttached(true);
      if (n === 5) setAttached(false);
      if (n === 7) for (const e of calendar.getEvents()) e.remove();
      if (n >= 1 && n <= 4) calendar.addEvent({ title: `Note ${++notes}`, start: day(n * 3 - 6), allDay: true });
    });
  }

  return stage.dispose;
}
