// Sync a List with eventsSet
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

const IDEAS = ['Retro', 'Demo day', 'Hack hour', 'Planning', 'Town hall', 'Pairing', 'Bug bash'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Add and remove events; the list on the left follows through eventsSet.',
  });

  const list = stage.aside(stage.preview ? 140 : 170);
  const heading = document.createElement('strong');
  const items = document.createElement('ul');
  items.style.cssText = 'margin:0;padding-left:16px;display:flex;flex-direction:column;gap:4px';
  list.append(heading, items);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [{ title: 'Kickoff', start: day(0) }],
      // The argument is every event in memory, the same array getEvents() returns.
      eventsSet: (events) => {
        heading.textContent = `${events.length} events`;
        items.replaceChildren(
          ...events.map((e) => {
            const li = document.createElement('li');
            li.textContent = `${e.title} · ${e.startStr}`;
            return li;
          }),
        );
      },
    }),
  );
  calendar.render();

  let n = 0;
  const add = () => calendar.addEvent({ title: IDEAS[n % IDEAS.length], start: day((n++ % 7) - new Date().getDay()) });
  const removeOldest = () => calendar.getEvents()[0]?.remove();
  stage.button('Add event', { onClick: add });
  stage.button('Remove oldest', { onClick: removeOldest });
  if (stage.preview) stage.every(1300, (i) => (i % 5 < 3 ? add() : removeOldest()));

  return stage.dispose;
}
