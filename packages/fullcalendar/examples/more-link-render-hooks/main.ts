// Custom +More Links: the hidden-event count as a colour-coded pill
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, seeded } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The pill gets hotter the more events a day is hiding.' });
  const rnd = seeded(7);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      dayMaxEvents: 1,
      events: Array.from({ length: 70 }, (_, i) => ({
        title: `Item ${i + 1}`,
        start: at(Math.floor(rnd() * 26) - 6, `${String(8 + Math.floor(rnd() * 8)).padStart(2, '0')}:00`),
      })),
      // class hooks: any more link, then only the row ones (month view)
      moreLinkClass: 'pill',
      rowMoreLinkClass: 'pill-row',
      // content: the info carries num and text
      moreLinkContent: (info) => ({ domNodes: [pill(info.num)] }),
      moreLinkDidMount: (info) => info.el.setAttribute('data-hidden', String(info.num)),
    }),
  );
  calendar.render();
  stage.say('moreLinkContent(info.num)');

  if (stage.preview) stage.every(1800, (i) => (i % 4 === 3 ? calendar.today() : calendar.next()));

  return stage.dispose;
}

function pill(num: number): HTMLElement {
  const span = document.createElement('span');
  span.textContent = `+${num}`;
  span.className = num > 3 ? 'hot' : 'warm';
  return span;
}
