// Format an Event's Span
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

const FORMATS = [
  { label: 'time only', value: { hour: 'numeric', minute: '2-digit' } },
  { label: 'weekday + time', value: { weekday: 'short', hour: 'numeric', minute: '2-digit' } },
  { label: 'month + day', value: { month: 'short', day: 'numeric' } },
] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The list beside the calendar is built with event.formatRange(format).' });

  const side = stage.aside(210);
  const lines = document.createElement('ul');
  lines.style.cssText = 'margin:0;padding-left:16px;display:flex;flex-direction:column;gap:8px';
  side.append(lines);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [
        { title: 'Workshop', start: at(0, '09:30'), end: at(0, '12:00') },
        { title: 'Road trip', start: day(1), end: day(4), allDay: true },
        { title: 'Reminder', start: at(2, '16:45') },
      ],
    }),
  );
  calendar.render();

  const show = (i: number) => {
    const format = FORMATS[i]!;
    lines.replaceChildren(
      ...calendar.getEvents().map((e) => {
        const li = document.createElement('li');
        // An event with no end formats just its start
        li.textContent = `${e.title}: ${e.formatRange(format.value)}`;
        return li;
      }),
    );
    stage.say(`formatRange(${format.label})`);
  };
  stage.select('Format', { options: FORMATS.map((f, i) => ({ value: i, label: f.label })), onChange: show });
  show(0);
  if (stage.preview) stage.every(1800, (i) => show((i + 1) % FORMATS.length));

  return stage.dispose;
}
