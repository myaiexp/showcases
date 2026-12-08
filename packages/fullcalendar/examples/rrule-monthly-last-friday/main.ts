// RRule: Last Friday of the Month: a rule the simple recurrence cannot express
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import rrulePlugin from '@fullcalendar/rrule';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { monthDay } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Step through months: the pay run is always the last Friday.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [rrulePlugin, breezyTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      events: [
        {
          title: 'Pay run',
          // all-day: dtstart has no time part
          rrule: { freq: 'monthly', byweekday: ['fr'], bysetpos: -1, dtstart: monthDay(1, -6), count: 18 },
          color: '#22c55e',
        },
        // the first Monday of each month
        {
          title: 'Board meeting',
          rrule: { freq: 'monthly', byweekday: ['mo'], bysetpos: 1, dtstart: monthDay(1, -6) },
          color: '#f59e0b',
        },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(1800, (i) => (i % 4 === 3 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
