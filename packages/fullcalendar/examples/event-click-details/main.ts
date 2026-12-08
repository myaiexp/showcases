// Click an Event for Details
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Click an event. The ones with a url would navigate; the handler stops that.',
  });

  const panel = stage.aside(stage.preview ? 150 : 210);
  const body = document.createElement('div');
  body.style.cssText = 'display:flex;flex-direction:column;gap:6px';
  panel.append(body);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [
        { id: 'a', title: 'Design crit', start: at(0, '10:00'), extendedProps: { where: 'Room 4' } },
        {
          id: 'b',
          title: 'Read the spec',
          start: day(1),
          url: 'https://example.com/spec',
          extendedProps: { where: 'Online' },
        },
        { id: 'c', title: 'Team lunch', start: at(3, '12:00'), extendedProps: { where: 'Kitchen' } },
      ],
      eventClick: (info) => {
        // a url would send the browser away; this keeps the click on the page
        info.jsEvent.preventDefault();
        show(info.event);
        stage.log(`eventClick: ${info.event.title} in ${info.view.type}`);
      },
    }),
  );
  calendar.render();

  const show = (e: ReturnType<Calendar['getEvents']>[number]) => {
    const heading = document.createElement('strong');
    heading.textContent = e.title;
    const when = document.createElement('span');
    when.textContent = e.startStr.replace('T', ' ').slice(0, 16);
    const where = document.createElement('span');
    where.textContent = `${e.extendedProps.where}${e.url ? ' · link: ' + new URL(e.url).pathname : ''}`;
    body.replaceChildren(heading, when, where);
  };
  show(calendar.getEventById('a')!);
  // A card cannot click; it opens each event's panel in turn.
  if (stage.preview) stage.every(1600, (i) => show(calendar.getEvents()[i % 3]!));

  return stage.dispose;
}
