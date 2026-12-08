// Events from a Function: daily figures generated for just the visible range
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { seeded } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Navigate: the function is asked only for the range on screen.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      // fetchInfo has start, end (exclusive), startStr, endStr and timeZone
      events: (info, success) => {
        stage.log(`events(): ${info.startStr.slice(0, 10)} to ${info.endStr.slice(0, 10)}`);
        const events = [];
        for (let d = new Date(info.start); d < info.end; d.setDate(d.getDate() + 1)) {
          // seeded by the date, so a day always shows the same figure
          const sales = Math.round(seeded(d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate())() * 900);
          events.push({
            title: `€${sales}`,
            start: new Date(d),
            allDay: true,
            color: sales > 600 ? '#16a34a' : sales > 300 ? '#ca8a04' : '#dc2626',
          });
        }
        success(events);
      },
    }),
  );
  calendar.render();
  stage.say('events(info, successCallback)');

  if (stage.preview) stage.every(1800, (i) => (i % 4 === 3 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
