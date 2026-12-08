// One Meeting, Four Time Zones: UTC events shown in a named time zone you switch live
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

const ZONES = ['Europe/Helsinki', 'America/New_York', 'Asia/Tokyo', 'UTC'];

// Stored in UTC: the trailing Z pins each instant, whatever zone the calendar shows.
const utc = (offset: number, time: string): string => `${day(offset)}T${time}:00Z`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      timeZone: ZONES[0],
      nowIndicator: true,
      // Hour-long slots stretched to fit, so the whole day is in view at once.
      slotDuration: '01:00',
      expandRows: true,
      events: [
        { title: 'Tokyo stand-up', start: utc(0, '00:30'), end: utc(0, '01:00'), color: '#f472b6' },
        { title: 'Helsinki design sync', start: utc(0, '07:00'), end: utc(0, '08:00'), color: '#a78bfa' },
        { title: 'All-hands (everyone)', start: utc(0, '13:00'), end: utc(0, '14:00'), color: '#fbbf24' },
        { title: 'New York planning', start: utc(0, '15:00'), end: utc(0, '16:30'), color: '#38bdf8' },
        { title: 'Release watch', start: utc(0, '20:00'), end: utc(0, '22:00'), color: '#34d399' },
      ],
    }),
  );
  calendar.render();

  const show = (zone: string): void => {
    calendar.setOption('timeZone', zone);
    // The all-hands is 13:00 UTC; ask the event where it now falls on this calendar.
    const allHands = calendar.getEvents().find((e) => e.title.startsWith('All-hands'));
    stage.say(`timeZone: ${zone} · all-hands at ${allHands ? calendar.formatDate(allHands.start!, { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }) : ''}`);
  };
  show(ZONES[0]!);
  stage.select('timeZone', { options: ZONES.map((z) => ({ label: z, value: z })), value: ZONES[0], onChange: show });

  if (stage.preview) stage.every(2200, (i) => show(ZONES[(i + 1) % ZONES.length]!));

  return stage.dispose;
}
