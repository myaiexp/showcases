// Drag Between Two Calendars
import { Calendar, type CalendarOptions } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import dayGridPlugin from 'fullcalendar/daygrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Drag an event from "To do" to "Done". The log shows the handlers of both calendars.',
  });

  // The "To do" calendar lives in the stage's side column, which this example owns.
  const side = stage.aside(stage.preview ? 250 : 470);
  side.style.padding = '0';
  const todoEl = document.createElement('div');
  todoEl.style.cssText = 'flex:1;min-height:0';
  side.append(todoEl);

  const shared: CalendarOptions = {
    plugins: [classicTheme, dayGridPlugin, interactionPlugin],
    initialView: 'dayGridWeek',
    weekends: false,
    editable: true,
  };

  const todo = stage.own(
    new Calendar(todoEl, {
      ...stage.options,
      ...shared,
      headerToolbar: { left: 'label', center: 'title', right: '' },
      buttons: { label: { text: 'To do' } },
      events: [
        { id: 't1', title: 'Write tests', start: day(0) },
        { id: 't2', title: 'Fix bug 214', start: day(1) },
        { id: 't3', title: 'Update docs', start: day(2) },
        { id: 't4', title: 'Cut release', start: day(3) },
      ],
      // fires on the sending calendar, before the receiver's handlers
      eventLeave: (info) => stage.log(`todo eventLeave: ${info.event.title}`),
      eventRemove: (info) => stage.log(`todo eventRemove: ${info.event.title}`),
    }),
  );
  todo.render();

  const done = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      ...shared,
      headerToolbar: { left: 'label', center: 'title', right: '' },
      buttons: { label: { text: 'Done' } },
      // the receiving calendar must set droppable
      droppable: true,
      eventAdd: (info) => stage.log(`done eventAdd: ${info.event.title}`),
      drop: (info) => stage.log(`done drop: ${info.dateStr}`),
      eventReceive: (info) => stage.log(`done eventReceive: ${info.event.title}`),
    }),
  );
  done.render();

  // A card cannot drag. It moves the events across the way a drop would: remove here, add there.
  if (stage.preview) {
    stage.every(1300, (i) => {
      const ev = todo.getEvents()[0];
      if (ev) {
        done.addEvent({ title: ev.title, start: ev.startStr, color: '#16a34a' });
        ev.remove();
      } else {
        done.getEvents().forEach((e) => e.remove());
        ['Write tests', 'Fix bug 214', 'Update docs', 'Cut release'].forEach((t, n) =>
          todo.addEvent({ title: t, start: day(n) }),
        );
      }
      stage.say(todo.getEvents().length ? 'dragged to Done' : '');
    });
  }

  return stage.dispose;
}
