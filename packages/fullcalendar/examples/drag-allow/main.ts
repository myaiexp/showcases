// eventAllow for Exact Drop Rules
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Try dropping events on earlier days, and "No Fridays" on a Friday.' });
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, dayGridPlugin, interactionPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      editable: true,
      // return false to refuse the proposed placement
      eventAllow: (dropInfo, draggedEvent) => {
        if (dropInfo.start < startOfToday) return false;
        if (draggedEvent?.id === 'nofri') return dropInfo.start.getDay() !== 5 && dropInfo.end.getDay() !== 6;
        return true;
      },
      events: [
        { title: 'Pay invoices', start: day(2), color: '#16a34a' },
        { id: 'nofri', title: 'No Fridays', start: day(3), color: '#e11d48' },
        { title: 'Plan trip', start: day(5), color: '#2563eb' },
      ],
      eventDrop: (i) => stage.log(`eventDrop: ${i.event.title} → ${i.event.startStr}`),
    }),
  );
  calendar.render();
  stage.say('eventAllow(dropInfo, draggedEvent)');

  // A card shows the allowed moves only, hopping the free event forward.
  if (stage.preview) {
    stage.every(1500, (i) => {
      const e = calendar.getEvents()[0]!;
      e.moveDates({ days: i % 6 < 3 ? 1 : -1 });
    });
  }

  return stage.dispose;
}
