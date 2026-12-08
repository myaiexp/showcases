// Batch Rendering: many changes, one rerender, counted through eventsSet
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  // eventsSet runs after each settled change to the event data: one count per rerender of it.
  let sets = 0;

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin, timeGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: '', center: 'title', right: '' },
      eventsSet: () => sets++,
    }),
  );
  calendar.render();

  // The same work twice: switch view, then add twelve events.
  const work = (): void => {
    calendar.changeView(calendar.view.type === 'dayGridMonth' ? 'timeGridWeek' : 'dayGridMonth');
    for (let i = 0; i < 12; i++) calendar.addEvent({ title: `Task ${i + 1}`, start: at(i % 5, `${9 + (i % 6)}:00`) });
  };
  const run = (batched: boolean): void => {
    calendar.removeAllEvents();
    sets = 0;
    if (batched) calendar.batchRendering(work);
    else work();
    stage.say(`${batched ? 'batchRendering' : 'unbatched'}: eventsSet ran ${sets}×`);
    stage.log(`${batched ? 'batched  ' : 'unbatched'}: eventsSet ran ${sets} times`);
  };
  stage.button('Run unbatched', { onClick: () => run(false) });
  stage.button('Run in batchRendering', { onClick: () => run(true) });
  run(true);

  if (stage.preview) stage.every(2000, (i) => run(i % 2 === 1));

  return stage.dispose;
}
