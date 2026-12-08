// iCalendar Feed from a Blob: an .ics string served as a blob
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import iCalendarPlugin from '@fullcalendar/icalendar';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

const stamp = (s: string): string => s.replace(/[-:]/g, '');
const dateOnly = (s: string): string => s.replace(/-/g, '');

// A small .ics document: floating local times, one all-day event and one three-day event.
function buildFeed(): string {
  const event = (uid: string, summary: string, props: string[]) => [
    'BEGIN:VEVENT',
    `UID:${uid}@showcase`,
    'DTSTAMP:20260101T000000Z',
    ...props,
    `SUMMARY:${summary}`,
    'END:VEVENT',
  ];
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Showcase//EN',
    ...event('a', 'Dentist', [`DTSTART:${stamp(at(1, '09:00'))}`, `DTEND:${stamp(at(1, '10:00'))}`]),
    ...event('b', 'Anna’s birthday', [
      `DTSTART;VALUE=DATE:${dateOnly(day(3))}`,
      `DTEND;VALUE=DATE:${dateOnly(day(4))}`,
    ]),
    ...event('c', 'Cabin weekend', [`DTSTART;VALUE=DATE:${dateOnly(day(5))}`, `DTEND;VALUE=DATE:${dateOnly(day(8))}`]),
    ...event('d', 'Lunch', [`DTSTART:${stamp(at(-2, '12:30'))}`, `DTEND:${stamp(at(-2, '13:30'))}`]),
    'END:VCALENDAR',
  ].join('\r\n');
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Events come from an .ics file, parsed in the browser.' });

  const url = URL.createObjectURL(new Blob([buildFeed()], { type: 'text/calendar' }));
  stage.onDispose(() => URL.revokeObjectURL(url));

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      // the plugin's type does not satisfy PluginInput in 7.1.5, hence the cast
      plugins: [iCalendarPlugin as never, monarchTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      // format: 'ics' is the part that makes it an iCalendar feed
      events: { url, format: 'ics', color: '#0ea5e9' },
      eventSourceSuccess: (events) => stage.log(`eventSourceSuccess: ${events.length} events parsed from the feed`),
    }),
  );
  calendar.render();
  stage.say('events: { url, format: "ics" }');

  return stage.dispose;
}
