// Background Event Hooks: labelled holiday and closure bands
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'The tinted days are background events with their own content and classes.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      events: [
        { title: 'Office closed', display: 'background', start: day(2), end: day(4), color: '#ef4444' },
        { title: 'Holiday', display: 'background', start: day(9), end: day(10), color: '#22c55e' },
        { title: 'Release', start: day(1) },
        { title: 'Planning', start: day(3) },
        { title: 'Demo', start: day(9) },
      ],
      // the general eventClass / eventContent do not reach background events; these do
      backgroundEventClass: 'bg-band',
      backgroundEventTitleClass: 'bg-label',
      backgroundEventContent: (info) => {
        const span = document.createElement('span');
        span.textContent = info.event.title;
        return { domNodes: [span] };
      },
      backgroundEventDidMount: (info) => stage.log(`backgroundEventDidMount: ${info.event.title}`),
    }),
  );
  calendar.render();
  stage.say('backgroundEventClass / backgroundEventContent');

  if (stage.preview) stage.every(1800, (i) => (i % 4 === 3 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
