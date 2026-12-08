// RRule: Every Other Week: freq, interval and byweekday as plain strings
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import rrulePlugin from '@fullcalendar/rrule';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Fortnightly sprint review on Monday and Thursday; the series ends in about ten weeks.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      // the plugin goes in plugins; rrule itself is the peer library it wraps
      plugins: [rrulePlugin, monarchTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      events: [
        {
          title: 'Sprint review',
          rrule: {
            freq: 'weekly',
            interval: 2,
            byweekday: ['mo', 'th'],
            dtstart: at(-30, '10:30'),
            until: day(70),
          },
          // each occurrence lasts this long
          duration: '01:30',
          color: '#8b5cf6',
        },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(1700, (i) => (i % 5 === 4 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
