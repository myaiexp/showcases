// External Items on a Month Grid
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import interactionPlugin, { Draggable } from 'fullcalendar/interaction';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';
import './style.css';

const SESSIONS = [
  { title: 'Morning yoga', startTime: '07:00', duration: '01:00', color: '#14b8a6' },
  { title: 'Lunch & learn', startTime: '12:00', duration: '01:00', color: '#f59e0b' },
  { title: 'Evening class', startTime: '18:30', duration: '02:00', color: '#8b5cf6' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Drop a session on any day: it lands at its own start time.' });

  const list = stage.aside(stage.preview ? 150 : 190);
  for (const s of SESSIONS) {
    const chip = document.createElement('div');
    chip.className = 'session';
    chip.textContent = `${s.title} ${s.startTime}`;
    chip.style.setProperty('--c', s.color);
    chip.dataset.title = s.title;
    list.append(chip);
  }
  stage.own(
    new Draggable(list, {
      itemSelector: '.session',
      // startTime applies when the drop target is all-day, like a month cell
      eventData: (chip) => SESSIONS.find((s) => s.title === chip.dataset.title)!,
    }),
  );

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, dayGridPlugin, interactionPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      editable: true,
      eventReceive: (info) =>
        stage.log(
          `eventReceive: ${info.event.title} at ${info.event.startStr.slice(5, 16)} (${info.event.allDay ? 'all-day' : 'timed'})`,
        ),
    }),
  );
  calendar.render();

  if (stage.preview) {
    stage.every(1400, (i) => {
      if (i % 4 === 3) return calendar.getEvents().forEach((e) => e.remove());
      const s = SESSIONS[i % 3]!;
      calendar.addEvent({
        title: s.title,
        color: s.color,
        start: `${day(((i * 2) % 12) - new Date().getDate() + 3)}T${s.startTime}:00`,
        duration: s.duration,
      });
    });
  }

  return stage.dispose;
}
