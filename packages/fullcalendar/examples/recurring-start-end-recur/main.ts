// Recurrence Window with startRecur and endRecur: a six-week evening course
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The course runs for six Wednesdays, then stops.' });
  const start = weekday(3);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      events: [
        {
          title: 'Pottery course',
          daysOfWeek: [3],
          startTime: '18:30',
          endTime: '20:30',
          startRecur: day(start),
          // exclusive: the sixth Wednesday is start + 35 days, so end the day after
          endRecur: day(start + 36),
          color: '#d97706',
        },
        { title: 'Open studio', daysOfWeek: [6], startTime: '10:00', endTime: '14:00', color: '#64748b' },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(1700, (i) => (i % 5 === 4 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
