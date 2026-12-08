// iCalendar Recurrence and Exceptions
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import iCalendarPlugin from '@fullcalendar/icalendar';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, weekday } from '../../shared/dates.ts';

const stamp = (s: string): string => s.replace(/[-:]/g, '');

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'A Mon/Wed/Fri lecture: this week’s Wednesday is cancelled and Monday’s moves to 11:00.',
  });
  const mon = weekday(1);
  const wed = weekday(3);

  const feed = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Showcase//EN',
    'BEGIN:VEVENT',
    'UID:lecture@showcase',
    'DTSTAMP:20260101T000000Z',
    `DTSTART:${stamp(at(mon - 28, '09:00'))}`,
    `DTEND:${stamp(at(mon - 28, '10:30'))}`,
    'RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR',
    // one occurrence is cancelled
    `EXDATE:${stamp(at(wed, '09:00'))}`,
    'SUMMARY:Physics lecture',
    'END:VEVENT',
    // a RECURRENCE-ID event replaces the occurrence it names
    'BEGIN:VEVENT',
    'UID:lecture@showcase',
    'DTSTAMP:20260101T000000Z',
    `RECURRENCE-ID:${stamp(at(mon, '09:00'))}`,
    `DTSTART:${stamp(at(mon, '11:00'))}`,
    `DTEND:${stamp(at(mon, '12:30'))}`,
    'SUMMARY:Physics lecture (moved)',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const url = URL.createObjectURL(new Blob([feed], { type: 'text/calendar' }));
  stage.onDispose(() => URL.revokeObjectURL(url));

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      // the plugin's type does not satisfy PluginInput in 7.1.5, hence the cast
      plugins: [iCalendarPlugin as never, formaTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '17:00',
      expandRows: true,
      events: { url, format: 'ics', color: '#6366f1' },
    }),
  );
  calendar.render();
  stage.button('Refetch feed', { onClick: () => calendar.refetchEvents() });

  if (stage.preview) stage.every(2000, (i) => (i % 3 === 2 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
