// Lazy Fetching
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Switch between month and week views and step around.' });
  let fetches = 0;

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin, timeGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: 'dayGridMonth,timeGridWeek' },
      lazyFetching: true,
      events: (info, success) => {
        fetches++;
        stage.log(`fetch #${fetches}: ${info.startStr.slice(0, 10)} to ${info.endStr.slice(0, 10)}`);
        success([{ title: 'Always there', start: day(0) }]);
      },
    }),
  );
  calendar.render();

  const report = () => stage.say(`lazyFetching ${calendar.getOption('lazyFetching')}: ${fetches} fetches`);
  stage.toggle('lazyFetching', {
    checked: true,
    onChange: (v) => {
      calendar.setOption('lazyFetching', v);
      fetches = 0;
      report();
    },
  });
  report();
  // A card walks week view, month view and back, within one month.
  if (stage.preview) {
    const steps = [
      () => calendar.changeView('timeGridWeek'),
      () => calendar.next(),
      () => calendar.prev(),
      () => calendar.changeView('dayGridMonth'),
      () => calendar.setOption('lazyFetching', !calendar.getOption('lazyFetching')),
    ];
    stage.every(1400, (i) => {
      steps[i % steps.length]!();
      report();
    });
  }

  return stage.dispose;
}
