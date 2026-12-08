// +More Link and Popover: a busy day with a cap on how many events show
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const BUSY = ['Standup', 'Design crit', 'Lunch', 'Sprint review', '1:1 Aino', 'Backlog grooming', 'Retro'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Click a "+more" link to open the popover with every event of that day.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      dayMaxEvents: 3,
      // 'popover' is the default click action for the more link
      moreLinkClick: 'popover',
      events: [
        ...BUSY.map((title, i) => ({ title, start: at(0, `${String(8 + i).padStart(2, '0')}:00`) })),
        { title: 'Quiet day thing', start: at(2, '10:00') },
        { title: 'Two things A', start: at(3, '09:00') },
        { title: 'Two things B', start: at(3, '11:00') },
        { title: 'Four things 1', start: at(5, '09:00') },
        { title: 'Four things 2', start: at(5, '10:00') },
        { title: 'Four things 3', start: at(5, '11:00') },
        { title: 'Four things 4', start: at(5, '12:00') },
      ],
    }),
  );
  calendar.render();

  const cap = (n: number | boolean) => {
    calendar.setOption('dayMaxEvents', n);
    stage.say(`dayMaxEvents: ${n}`);
  };
  stage.slider('dayMaxEvents', { min: 1, max: 8, step: 1, value: 3, onInput: cap });
  if (stage.preview) {
    const caps = [3, 2, 1, true, 5, false];
    stage.every(1500, (i) => cap(caps[i % caps.length]!));
  }

  return stage.dispose;
}
