// eventSlicing Around a +more Link
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'One crowded day in the middle of a week-long event.' });
  const mon = weekday(1);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      dayMaxEvents: 2,
      eventSlicing: true,
      events: [
        { title: 'Conference week', start: day(mon), end: day(mon + 5), color: '#6366f1' },
        { title: 'Keynote', start: day(mon + 2), color: '#f97316' },
        { title: 'Workshop A', start: day(mon + 2), color: '#10b981' },
        { title: 'Workshop B', start: day(mon + 2), color: '#ec4899' },
      ],
    }),
  );
  calendar.render();

  const apply = (on: boolean) => {
    calendar.setOption('eventSlicing', on);
    stage.say(`eventSlicing: ${on}`);
  };
  stage.toggle('eventSlicing', { checked: true, onChange: apply });
  if (stage.preview) stage.every(1800, (i) => apply(i % 2 === 1));

  return stage.dispose;
}
