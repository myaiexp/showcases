// Serialise with toPlainObject: the JSON you would save for an event
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click an event to see its JSON.' });

  const side = stage.aside(250);
  const out = document.createElement('pre');
  out.style.cssText = 'margin:0;font:11px/1.4 ui-monospace,monospace;white-space:pre-wrap;word-break:break-all';
  side.append(out);

  let collapse = false;
  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [
        {
          id: 'p1',
          title: 'Pay invoice',
          start: day(1),
          color: '#ef4444',
          extendedProps: { amount: 420, paid: false },
        },
        { id: 'p2', title: 'Board call', start: at(0, '15:00'), end: at(0, '16:00'), extendedProps: { room: 'North' } },
        { id: 'p3', title: 'Conference', start: day(2), end: day(4), allDay: true },
      ],
      eventClick: (info) => show(info.event),
    }),
  );
  calendar.render();

  // toJSON is an alias, so JSON.stringify(event) gives the same data
  const show = (e: ReturnType<Calendar['getEvents']>[number]) => {
    out.textContent = JSON.stringify(e.toPlainObject({ collapseExtendedProps: collapse }), null, 2);
    current = e.id;
  };
  let current = 'p1';
  show(calendar.getEventById(current)!);
  stage.toggle('collapseExtendedProps', {
    checked: false,
    onChange: (v) => {
      collapse = v;
      show(calendar.getEventById(current)!);
    },
  });
  if (stage.preview) stage.every(1800, (i) => show(calendar.getEvents()[i % 3]!));

  return stage.dispose;
}
