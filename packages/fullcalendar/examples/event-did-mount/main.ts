// eventDidMount and eventWillUnmount
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Hover an event for its native tooltip. Add and remove events to see both hooks.',
  });
  let mounted = 0;

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [
        { title: 'Invoice due', start: day(1), extendedProps: { note: 'Pay within 14 days' } },
        { title: 'Server patch', start: day(3), extendedProps: { note: 'Window 02:00–04:00' } },
      ],
      // info.el exists only in these two hooks
      eventDidMount: (info) => {
        mounted++;
        info.el.title = `${info.event.title}: ${info.event.extendedProps.note ?? 'no note'}`;
        info.el.dataset.mounted = String(mounted);
        stage.log(`eventDidMount: ${info.event.title}`);
        stage.say(`eventDidMount: ${info.event.title}`);
      },
      eventWillUnmount: (info) => {
        stage.log(`eventWillUnmount: ${info.event.title}`);
        stage.say(`eventWillUnmount: ${info.event.title}`);
      },
    }),
  );
  calendar.render();

  let n = 0;
  const add = () =>
    calendar.addEvent({ title: `Extra ${++n}`, start: day(n % 6), extendedProps: { note: 'added later' } });
  const removeLast = () => calendar.getEvents().at(-1)?.remove();
  stage.button('Add event', { onClick: add });
  stage.button('Remove last', { onClick: removeLast });
  if (stage.preview) stage.every(1500, (i) => (i % 2 === 0 ? add() : removeLast()));

  return stage.dispose;
}
