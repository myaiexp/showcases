// Hover Preview with eventMouseEnter
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Move the pointer over the events.' });

  const panel = stage.aside(stage.preview ? 150 : 200);
  const text = document.createElement('div');
  panel.append(text);
  const idle = () => (text.textContent = 'Hover an event');

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '15:00',
      expandRows: true,
      events: [
        {
          title: 'Roadmap',
          start: at(0, '09:00'),
          end: at(0, '10:30'),
          extendedProps: { owner: 'Aino', note: 'Q3 themes' },
        },
        {
          title: 'Hiring',
          start: at(1, '11:00'),
          end: at(1, '12:00'),
          extendedProps: { owner: 'Jonas', note: 'Two finalists' },
        },
        {
          title: 'Incident review',
          start: at(2, '13:00'),
          end: at(2, '14:30'),
          extendedProps: { owner: 'Sara', note: 'Postmortem draft' },
        },
      ],
      eventMouseEnter: (info) => {
        enter(info.event);
        info.el.style.outline = '2px solid #fbbf24';
        stage.log(`eventMouseEnter: ${info.event.title}`);
      },
      eventMouseLeave: (info) => {
        idle();
        info.el.style.outline = '';
        stage.log(`eventMouseLeave: ${info.event.title}`);
      },
    }),
  );
  calendar.render();

  const enter = (e: ReturnType<Calendar['getEvents']>[number]) => {
    text.textContent = `${e.title}, owner ${e.extendedProps.owner}: ${e.extendedProps.note}`;
  };
  idle();
  if (stage.preview) stage.every(1500, (i) => (i % 2 === 0 ? enter(calendar.getEvents()[(i / 2) % 3]!) : idle()));

  return stage.dispose;
}
