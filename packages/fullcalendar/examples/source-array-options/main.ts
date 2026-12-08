// Event Source Options on an Array
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Design events can be dragged. Finance events are read-only because their source says editable: false.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '17:00',
      expandRows: true,
      eventSources: [
        {
          id: 'design',
          // these four options apply to every event in the array below
          color: '#a855f7',
          contrastColor: '#ffffff',
          className: 'src-design',
          editable: true,
          events: [
            { title: 'Crit', start: at(0, '10:00'), end: at(0, '11:00') },
            { title: 'Brand workshop', start: at(2, '13:00'), end: at(2, '15:30') },
          ],
        },
        {
          id: 'finance',
          color: '#334155',
          contrastColor: '#fbbf24',
          className: 'src-finance',
          editable: false,
          events: [
            { title: 'Month-end close', start: at(1, '09:00'), end: at(1, '12:00') },
            { title: 'Audit prep', start: at(3, '11:00'), end: at(3, '13:00') },
          ],
        },
      ],
      eventDrop: (info) => stage.log(`eventDrop: ${info.event.title} (source ${info.event.source?.id})`),
    }),
  );
  calendar.render();
  stage.say('two sources: purple is editable, slate is not');

  return stage.dispose;
}
