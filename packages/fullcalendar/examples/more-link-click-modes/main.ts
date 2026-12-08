// What a +More Link Does: popover, week, day, a named view or your own function
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const MODES = ['popover', 'week', 'day', 'timeGridWeek', 'function'] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Choose what the +more link does, then click one.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, dayGridPlugin, timeGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' },
      dayMaxEvents: 2,
      moreLinkClick: 'popover',
      events: ['Alpha', 'Beta', 'Gamma', 'Delta'].flatMap((title, i) => [
        { title: `${title} 1`, start: at(i - 1, '09:00') },
        { title: `${title} 2`, start: at(i - 1, '10:00') },
        { title: `${title} 3`, start: at(i - 1, '11:00') },
      ]),
    }),
  );
  calendar.render();

  const apply = (mode: (typeof MODES)[number]) => {
    calendar.setOption(
      'moreLinkClick',
      mode === 'function'
        ? // a function gets the day, every segment and the hidden ones; returning a string picks the action
          (info) => {
            stage.log(`moreLinkClick(): ${info.hiddenSegs.length} hidden on ${info.date.toDateString()}`);
            return 'day';
          }
        : mode,
    );
    stage.say(`moreLinkClick: ${mode}`);
  };
  stage.select('moreLinkClick', { options: MODES.map((m) => ({ value: m, label: m })), onChange: apply });
  if (stage.preview) {
    stage.every(1600, (i) => apply(MODES[(i + 1) % MODES.length]!));
  }

  return stage.dispose;
}
