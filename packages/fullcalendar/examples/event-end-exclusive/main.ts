// Exclusive End Dates: an all-day end of day+3 paints three days, not four
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The buttons move the end date of the trip; the event stops before it.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [
        { id: 'trip', title: 'Berlin trip', start: day(1), end: day(4), allDay: true, color: '#0ea5e9' },
        // a timed event ending at midnight does not touch the next day
        { title: 'Night shift', start: at(0, '20:00'), end: at(1, '00:00'), color: '#8b5cf6' },
      ],
    }),
  );
  calendar.render();

  const trip = calendar.getEventById('trip')!;
  const report = () => stage.say(`start ${trip.startStr}, end ${trip.endStr} (exclusive): covers ${days()} day(s)`);
  const days = () => Math.round((trip.end!.getTime() - trip.start!.getTime()) / 86400000);
  report();

  // setEnd moves only the end; the calendar redraws the shorter or longer bar.
  const nudge = (n: number) => {
    trip.setEnd(day(1 + Math.max(1, days() + n)));
    report();
  };
  stage.button('End -1 day', { onClick: () => nudge(-1) });
  stage.button('End +1 day', { onClick: () => nudge(1) });
  if (stage.preview) stage.every(1600, (i) => nudge(i % 6 < 3 ? 1 : -1));

  return stage.dispose;
}
