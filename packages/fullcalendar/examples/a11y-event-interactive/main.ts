// Keyboard-Focusable Events
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

type Mode = 'unset' | 'true' | 'false';
const MODES: Mode[] = ['unset', 'true', 'false'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Press Tab inside the calendar and see which events take focus. Enter activates one.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [
        { title: 'Plain', start: day(0) },
        // a url always makes an event a focusable link
        { title: 'Has a url', start: day(1), url: 'https://example.com/event' },
        // a per-event flag, consulted only while eventInteractive is unset
        { title: 'interactive: true', start: day(2), interactive: true },
        { title: 'interactive: false', start: day(3), interactive: false },
      ],
      // with a click handler, unset means every event is interactive unless it says otherwise
      eventClick: (info) => {
        info.jsEvent.preventDefault();
        stage.log(`eventClick: ${info.event.title}`);
      },
    }),
  );
  calendar.render();

  const apply = (mode: Mode) => {
    calendar.setOption('eventInteractive', mode === 'unset' ? undefined : mode === 'true');
    // read the real tab order back: tabbable events carry tabindex 0, links are anchors
    stage.after(300, () => {
      const tabbable = stage.root.querySelectorAll('[tabindex="0"], a[href]').length;
      stage.say(`eventInteractive ${mode}: ${tabbable}/${calendar.getEvents().length} tabbable`);
    });
  };
  stage.select('eventInteractive', { options: MODES.map((m) => ({ value: m, label: m })), onChange: apply });
  apply('unset');
  if (stage.preview) stage.every(1800, (i) => apply(MODES[(i + 1) % MODES.length]!));

  return stage.dispose;
}
