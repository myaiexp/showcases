// Popover Close Button and Format
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Click "+more" on today. The popover title, close button and outline come from the hooks.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      dayMaxEvents: 2,
      events: ['Breakfast', 'Gym', 'Standup', 'Review', 'Dinner'].map((title, i) => ({
        title,
        start: at(0, `${String(7 + i * 3).padStart(2, '0')}:00`),
      })),
      // the title of the popover: weekday, month and day
      popoverFormat: { weekday: 'long', month: 'long', day: 'numeric' },
      popoverClass: 'agenda-popover',
      // the close button's accessible label, and its icon
      closeHint: 'Close the day list',
      popoverCloseContent: () => {
        const x = document.createElement('span');
        x.textContent = 'Done';
        x.style.cssText = 'font-size:12px;padding:0 6px';
        return { domNodes: [x] };
      },
      moreLinkClick: () => {
        // the popover opens after this returns; tag it from outside, since it lives in <body>
        stage.after(60, () => {
          const pop = document.querySelector<HTMLElement>('.agenda-popover');
          if (pop) pop.style.outline = '2px solid #f472b6';
        });
        return 'popover';
      },
    }),
  );
  calendar.render();
  stage.say('popoverFormat + popoverCloseContent');

  if (stage.preview) stage.every(1800, (i) => (i % 4 === 3 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
