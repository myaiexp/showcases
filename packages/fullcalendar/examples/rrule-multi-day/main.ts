// RRule: Multi-Day Occurrences: a three-day retreat every ten days
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import rrulePlugin from '@fullcalendar/rrule';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Every tenth day starts a three-day retreat.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [rrulePlugin, formaTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      events: [
        {
          title: 'Retreat',
          rrule: { freq: 'daily', interval: 10, dtstart: day(-40) },
          duration: { days: 3 },
          color: '#a855f7',
        },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(1800, (i) => (i % 4 === 3 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
