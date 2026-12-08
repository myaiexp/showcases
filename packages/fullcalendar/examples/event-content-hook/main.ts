// Custom Event Content
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

const APPOINTMENTS: [number, string, string, string, string, string][] = [
  [0, '09:00', '10:30', 'Check-up', 'Aino Mäkelä', '#38bdf8'],
  [0, '11:00', '11:25', 'Quick call', 'Jonas Berg', '#a78bfa'],
  [1, '13:00', '15:00', 'Fitting', 'Sara Lind', '#f472b6'],
  [2, '09:30', '10:00', 'Follow-up', 'Eero Laine', '#34d399'],
  [3, '10:00', '12:00', 'Consultation', 'Lea Nieminen', '#fbbf24'],
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      events: APPOINTMENTS.map(([d, from, to, title, client, color]) => ({
        title,
        start: at(d, from),
        end: at(d, to),
        color,
        contrastColor: '#0b0d12',
        extendedProps: { client },
      })),
      eventContent: (info) => {
        const client = info.event.extendedProps.client as string;
        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = client
          .split(' ')
          .map((w) => w[0])
          .join('');
        const text = document.createElement('div');
        text.className = 'lines';
        const title = document.createElement('strong');
        title.textContent = info.event.title;
        text.append(title);
        // isShort is true when the event is too short for a second line
        if (!info.isShort) {
          const who = document.createElement('span');
          who.textContent = `${info.timeText} · ${client}`;
          text.append(who);
        }
        return { domNodes: [badge, text] };
      },
    }),
  );
  calendar.render();
  stage.say('eventContent → { domNodes }');

  return stage.dispose;
}
