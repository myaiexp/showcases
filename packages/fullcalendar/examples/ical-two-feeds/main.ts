// Two iCalendar Feeds, Two Colours
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import iCalendarPlugin from '@fullcalendar/icalendar';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const stamp = (s: string): string => s.replace(/[-:]/g, '');

function feed(events: [string, string, string][]): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Showcase//EN',
    ...events.flatMap(([summary, from, to], i) => [
      'BEGIN:VEVENT',
      `UID:${i}-${summary.length}@showcase`,
      'DTSTAMP:20260101T000000Z',
      `DTSTART:${stamp(from)}`,
      `DTEND:${stamp(to)}`,
      `SUMMARY:${summary}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ].join('\r\n');
}
const blobUrl = (text: string) => URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Toggle a source to hide or show a whole feed.' });

  const work = blobUrl(
    feed([
      ['Quarterly review', at(0, '10:00'), at(0, '12:00')],
      ['Client call', at(2, '15:00'), at(2, '16:00')],
      ['Planning', at(3, '09:00'), at(3, '10:30')],
    ]),
  );
  const family = blobUrl(
    feed([
      ['School concert', at(1, '18:00'), at(1, '19:30')],
      ['Grandma visit', at(4, '13:00'), at(4, '17:00')],
      ['Swim lesson', at(2, '17:00'), at(2, '18:00')],
    ]),
  );
  stage.onDispose(() => {
    URL.revokeObjectURL(work);
    URL.revokeObjectURL(family);
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      // the plugin's type does not satisfy PluginInput in 7.1.5, hence the cast
      plugins: [iCalendarPlugin as never, pulseTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      eventSources: [
        { id: 'work', url: work, format: 'ics', color: '#3b82f6' },
        { id: 'family', url: family, format: 'ics', color: '#f472b6' },
      ],
    }),
  );
  calendar.render();

  const toggle = (id: string, on: boolean) => {
    if (on)
      calendar.addEventSource({
        id,
        url: id === 'work' ? work : family,
        format: 'ics',
        color: id === 'work' ? '#3b82f6' : '#f472b6',
      });
    else calendar.getEventSourceById(id)?.remove();
    stage.say(`${id}: ${on ? 'added' : 'removed'}; ${calendar.getEventSources().length} sources`);
  };
  stage.toggle('Work feed', { checked: true, onChange: (v) => toggle('work', v) });
  stage.toggle('Family feed', { checked: true, onChange: (v) => toggle('family', v) });
  if (stage.preview) stage.every(2200, (i) => toggle(i % 2 ? 'work' : 'family', i % 4 >= 2));

  return stage.dispose;
}
