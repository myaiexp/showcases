// Five Ways to Inject Content: text, html, DOM nodes, virtual DOM, and a function choosing
import { Calendar } from 'fullcalendar';
import { createElement } from 'fullcalendar/preact';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day, weekday } from '../../shared/dates.ts';
import './style.css';

type Format = 'text' | 'html' | 'domNodes' | 'vdom' | 'computed';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const mon = weekday(1);
  const formats: Format[] = ['text', 'html', 'domNodes', 'vdom', 'computed'];

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: '', center: 'title', right: '' },
      events: formats.map((format, i) => ({ title: `Event ${i + 1}`, start: day(mon + i), extendedProps: { format } })),
      // The function form: it receives the event and returns one of the other formats.
      eventContent: (info) => {
        const format = info.event.extendedProps.format as Format;
        if (format === 'text') {
          // Plain string: shown as text, never parsed as markup.
          return 'plain <b>text</b>';
        }
        if (format === 'html') {
          // { html }: parsed as markup. Use only with markup you wrote yourself.
          return { html: '<i>html</i> <b>markup</b>' };
        }
        if (format === 'domNodes') {
          const badge = document.createElement('span');
          badge.className = 'badge';
          badge.textContent = 'domNodes';
          const title = document.createElement('span');
          title.textContent = ` ${info.event.title}`;
          return { domNodes: [badge, title] };
        }
        if (format === 'vdom') {
          // FullCalendar renders with Preact; a vnode from its createElement is accepted too.
          return createElement('span', { className: 'vdom' }, '⚛ vnode ', info.event.title);
        }
        // Anything worked out from the argument: here the weekday and whether it is today.
        return `${info.event.start?.toLocaleDateString(undefined, { weekday: 'long' })}${info.isToday ? ' (today)' : ''}`;
      },
    }),
  );
  calendar.render();
  stage.say('text · html · domNodes · vnode · computed');

  return stage.dispose;
}
