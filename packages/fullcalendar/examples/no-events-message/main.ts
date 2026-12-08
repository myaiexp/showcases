// No-Events Message: An empty list shows "No events to display"
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import listPlugin from 'fullcalendar/list';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Page through the week: the empty days show a custom message with a button to the next event.',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, listPlugin],
      initialView: 'listDay',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      noEventsText: 'A free day',
      noEventsContent: (info) => {
        const box = document.createElement('div');
        box.className = 'empty';
        const head = document.createElement('strong');
        head.textContent = info.text;
        const hint = document.createElement('span');
        const next = calendar
          .getEvents()
          .filter((e) => e.start && e.start > info.view.activeEnd)
          .sort((a, b) => a.start!.getTime() - b.start!.getTime())[0];
        hint.textContent = next
          ? `Next up: ${next.title} on ${calendar.formatDate(next.start!, { weekday: 'long', day: 'numeric', month: 'short' })}`
          : 'Nothing booked ahead';
        box.append(head, hint);
        return { domNodes: [box] };
      },
      events: [
        { title: 'Workshop', start: at(0, '10:00'), end: at(0, '12:00'), color: '#a78bfa' },
        { title: 'Dinner with Mari', start: at(3, '19:00'), color: '#f472b6' },
        { title: 'Review', start: at(5, '15:00'), color: '#38bdf8' },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(1500, (i) => (i % 3 === 2 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
