// RRule: Skip Dates with exdate and exrule
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import rrulePlugin from '@fullcalendar/rrule';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'A Monday is skipped by exdate, and a two-week gap comes from exrule.' });
  const monday = weekday(1);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [rrulePlugin, pulseTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      events: [
        {
          title: 'Stand-up',
          rrule: { freq: 'weekly', byweekday: ['mo', 'tu', 'we', 'th', 'fr'], dtstart: day(monday - 28) },
          // single dates removed from the series
          exdate: [day(monday + 2), day(monday + 3)],
          // everything this second rule produces is removed too
          exrule: { freq: 'daily', dtstart: day(monday + 14), until: day(monday + 27) },
          color: '#0ea5e9',
        },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(1700, (i) => (i % 4 === 3 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
