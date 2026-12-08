// Time Zone Switcher: one meeting on five clocks
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

const ZONES = ['UTC', 'Europe/Helsinki', 'Europe/London', 'America/New_York', 'Asia/Tokyo'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Pick a time zone: the 10:00 UTC all-hands lands at a different hour on each clock.',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      timeZone: 'UTC',
      slotMinTime: '00:00',
      slotMaxTime: '24:00',
      scrollTime: '06:00',
      allDaySlot: false,
      eventTimeFormat: { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' },
      events: [
        { title: 'All-hands', start: `${day(0)}T10:00:00Z`, end: `${day(0)}T11:00:00Z`, color: '#a78bfa' },
        { title: 'Handover', start: `${day(0)}T16:00:00Z`, end: `${day(0)}T17:00:00Z`, color: '#38bdf8' },
      ],
    }),
  );
  calendar.render();

  const apply = (tz: string) => {
    calendar.setOption('timeZone', tz);
    stage.say(`timeZone: '${tz}'`);
  };
  stage.select('timeZone', { options: ZONES.map((value) => ({ value, label: value })), value: 'UTC', onChange: apply });
  if (stage.preview) stage.every(1700, (i) => apply(ZONES[(i + 1) % ZONES.length]!));

  return stage.dispose;
}
