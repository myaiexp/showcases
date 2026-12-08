// eventOrderStrict: compact layout versus the order you asked for
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Titles are sorted A to Z. Strict mode keeps that order even where it leaves gaps.',
  });
  const mon = weekday(1);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      eventOrder: 'title',
      eventOrderStrict: false,
      events: [
        { title: 'A Kickoff', start: day(mon + 1), color: '#3b82f6' },
        { title: 'B Offsite (3 days)', start: day(mon), end: day(mon + 3), color: '#f97316' },
        { title: 'C Review', start: day(mon + 1), color: '#10b981' },
        { title: 'D Retro', start: day(mon + 2), color: '#a855f7' },
        { title: 'E Party', start: day(mon + 2), color: '#ec4899' },
      ],
    }),
  );
  calendar.render();

  const apply = (strict: boolean) => {
    calendar.setOption('eventOrderStrict', strict);
    stage.say(`eventOrderStrict: ${strict}`);
  };
  stage.toggle('eventOrderStrict', { checked: false, onChange: apply });
  if (stage.preview) stage.every(1700, (i) => apply(i % 2 === 0));

  return stage.dispose;
}
