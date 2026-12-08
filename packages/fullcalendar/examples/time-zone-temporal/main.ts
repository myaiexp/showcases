// Time Zone With Temporal: A Date from the API only reads as local or UTC
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/forma/theme.css';
import { Temporal } from 'temporal-polyfill';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

const ZONE = 'America/New_York';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      timeZone: ZONE,
      slotMinTime: '06:00',
      slotMaxTime: '22:00',
      allDaySlot: false,
      dateClick: (info) => {
        // info.date is a plain Date; Temporal puts it on the calendar's clock.
        const zdt = Temporal.Instant.fromEpochMilliseconds(info.date.getTime()).toZonedDateTimeISO(ZONE);
        stage.log(`dateClick: ${info.date.toISOString()} is ${zdt.toString()}`);
      },
      events: [{ title: 'Studio session', start: `${day(0)}T13:00:00Z`, end: `${day(0)}T15:00:00Z`, color: '#34d399' }],
    }),
  );
  calendar.render();

  // The card clicks a slot through the same conversion.
  if (stage.preview) {
    const zdt = Temporal.Instant.fromEpochMilliseconds(Date.now()).toZonedDateTimeISO(ZONE);
    stage.say(`Temporal: now is ${zdt.hour}:${String(zdt.minute).padStart(2, '0')} in ${ZONE}`);
  }

  return stage.dispose;
}
