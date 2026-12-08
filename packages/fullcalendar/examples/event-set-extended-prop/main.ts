// Update Custom Data with setExtendedProp
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Sign people up; the seat count lives in extendedProps.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '09:00',
      slotMaxTime: '15:00',
      expandRows: true,
      events: [
        {
          id: 'ws',
          title: 'Pottery workshop',
          start: at(0, '10:00'),
          end: at(0, '12:30'),
          extendedProps: { seats: 8 },
        },
        { id: 'ws2', title: 'Sketching', start: at(0, '13:00'), end: at(0, '14:30'), extendedProps: { seats: 3 } },
      ],
      // Runs again each time the event data changes
      eventContent: (info) => {
        const seats = info.event.extendedProps.seats as number;
        const wrap = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = info.event.title;
        const badge = document.createElement('div');
        badge.textContent = seats > 0 ? `${seats} seats left` : 'Full';
        wrap.append(title, badge);
        return { domNodes: [wrap] };
      },
    }),
  );
  calendar.render();

  const signUp = (id: string) => {
    const e = calendar.getEventById(id)!;
    const left = e.extendedProps.seats as number;
    e.setExtendedProp('seats', left > 0 ? left - 1 : 8);
    stage.say(`seats = ${e.extendedProps.seats}: ${e.title}`);
  };
  stage.button('Sign up: pottery', { onClick: () => signUp('ws') });
  stage.button('Sign up: sketching', { onClick: () => signUp('ws2') });
  if (stage.preview) stage.every(1000, (i) => signUp(i % 3 === 2 ? 'ws2' : 'ws'));

  return stage.dispose;
}
