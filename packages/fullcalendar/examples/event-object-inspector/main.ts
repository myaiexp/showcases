// Event Object Inspector: the read-only properties of whichever event you pick
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click an event to read its properties.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      expandRows: true,
      events: [
        { id: 'a', title: 'Standup', start: at(0, '09:00'), end: at(0, '09:15'), extendedProps: { team: 'eng' } },
        {
          id: 'b',
          title: 'Design crit',
          start: at(1, '11:00'),
          end: at(1, '12:00'),
          extendedProps: { team: 'design' },
        },
        { id: 'c', title: 'Planning', start: at(2, '14:00'), end: at(2, '16:00'), extendedProps: { team: 'eng' } },
        { id: 'd', title: 'Team day', start: day(3), allDay: true },
      ],
      // The Event Object is read-only: these are all plain reads.
      eventClick: (info) => stage.say(describe(info.event)),
    }),
  );
  calendar.render();

  // A card cannot click, so it reads each event's properties in turn.
  if (stage.preview) {
    stage.every(2200, (i) => {
      const events = calendar.getEvents();
      stage.say(describe(events[i % events.length]!));
    });
  }

  return stage.dispose;
}

function describe(e: ReturnType<Calendar['getEvents']>[number]): string {
  return `${e.id} "${e.title}" ${e.startStr.slice(5, 16)} → ${e.endStr.slice(5, 16) || 'no end'} ${JSON.stringify(e.extendedProps)}`;
}
