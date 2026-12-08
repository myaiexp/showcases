// Force Event Duration: event.end is null until forceEventDuration assigns one
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Toggle the flag; the caption reads event.end from the Event Object.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      defaultTimedEventDuration: '01:30',
      forceEventDuration: false,
      events: [
        { id: 'sync', title: 'Sync', start: at(0, '09:00') },
        { title: 'Lunch & learn', start: at(0, '12:00'), end: at(0, '12:45') },
      ],
    }),
  );
  calendar.render();

  const apply = (force: boolean) => {
    calendar.setOption('forceEventDuration', force);
    // The option reparses events, so ask for the event again
    const end = calendar.getEventById('sync')?.end;
    stage.say(
      `forceEventDuration ${force}: end = ${end ? end.toLocaleTimeString([], { timeStyle: 'short' }) : 'null'}`,
    );
  };
  apply(false);
  stage.toggle('forceEventDuration', { checked: false, onChange: apply });
  if (stage.preview) stage.every(2200, (i) => apply(i % 2 === 0));

  return stage.dispose;
}
