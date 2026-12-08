// Continuing Events with isStart and isEnd
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { monthDay } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Events that cross a week break show "◀ continues" and "carries on ▶".' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [
        { title: 'Summer school', start: monthDay(5), end: monthDay(19), color: '#0ea5e9' },
        { title: 'Road trip', start: monthDay(10), end: monthDay(13), color: '#f97316' },
        { title: 'Inventory', start: monthDay(22), end: monthDay(26), color: '#a855f7' },
      ],
      eventContent: (info) => {
        const span = document.createElement('span');
        // isStart: this piece holds the event's first day. isEnd: its last day.
        span.textContent = `${info.isStart ? '' : '◀ '}${info.event.title}${info.isEnd ? '' : ' ▶'}`;
        return { domNodes: [span] };
      },
    }),
  );
  calendar.render();
  stage.say('info.isStart / info.isEnd');

  return stage.dispose;
}
