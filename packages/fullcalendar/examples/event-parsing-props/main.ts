// Event Parsing Properties: one plain event object per property worth knowing
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Click an event. The one with a url would navigate away, so the click handler cancels it.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      events: [
        // id, plus keys FullCalendar does not know, which land in extendedProps
        { id: 'kickoff', title: 'Kickoff', start: at(0, '09:30'), end: at(0, '11:00'), room: 'Aurora', owner: 'Aino' },
        // end is exclusive: this covers three days, not four
        { id: 'offsite', title: 'Offsite', start: day(2), end: day(5), allDay: true, color: '#14b8a6' },
        // a url makes the event a link
        { id: 'docs', title: 'Read the docs', start: day(1), url: 'https://example.com/docs' },
        // className is a string in v7; color and contrastColor replace the v6 colour trio
        {
          id: 'launch',
          title: 'Launch',
          start: at(4, '14:00'),
          className: 'launch',
          color: '#e11d48',
          contrastColor: '#fff',
        },
        // editable overrides the calendar-wide setting for this event; display forces a block
        {
          id: 'pinned',
          title: 'Pinned',
          start: at(-1, '10:00'),
          editable: false,
          display: 'block',
          extendedProps: { note: 'explicit extendedProps' },
        },
      ],
      eventClick: (info) => {
        info.jsEvent.preventDefault();
        stage.log(
          `${info.event.id}: ${info.event.startStr} to ${info.event.endStr || '(no end)'} ${JSON.stringify(info.event.extendedProps)}`,
        );
      },
    }),
  );
  calendar.render();
  stage.say('Each event is a plain object: id, start, end, allDay, url, className, color, display, extendedProps.');

  return stage.dispose;
}
