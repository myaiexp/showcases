// Move Only or Resize Only
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Switch the two flags and try dragging and stretching an event.' });

  const flags = { start: true, duration: false };

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      eventStartEditable: true,
      eventDurationEditable: false,
      events: [
        { title: 'Design sprint', start: at(0, '09:00'), end: at(0, '11:00'), color: '#8b5cf6' },
        { title: 'Customer visit', start: at(2, '12:00'), end: at(2, '14:00'), color: '#f97316' },
      ],
      // the title shows what the options currently allow
      eventContent: (info) => {
        const move = flags.start;
        const resize = flags.duration;
        const div = document.createElement('div');
        div.textContent = `${info.event.title}: ${move ? 'move' : 'no move'}, ${resize ? 'resize' : 'no resize'}`;
        return { domNodes: [div] };
      },
      eventDrop: (i) => stage.log(`eventDrop: ${i.event.title}`),
      eventResize: (i) => stage.log(`eventResize: ${i.event.title}`),
    }),
  );
  calendar.render();

  const apply = () => {
    calendar.setOption('eventStartEditable', flags.start);
    calendar.setOption('eventDurationEditable', flags.duration);
    stage.say(`start editable ${flags.start}, duration editable ${flags.duration}`);
  };
  stage.toggle('eventStartEditable', {
    checked: true,
    onChange: (v) => {
      flags.start = v;
      apply();
    },
  });
  stage.toggle('eventDurationEditable', {
    checked: false,
    onChange: (v) => {
      flags.duration = v;
      apply();
    },
  });
  apply();
  if (stage.preview) {
    const combos: [boolean, boolean][] = [
      [true, false],
      [false, true],
      [true, true],
      [false, false],
    ];
    stage.every(1700, (i) => {
      [flags.start, flags.duration] = combos[(i + 1) % combos.length]!;
      apply();
    });
  }

  return stage.dispose;
}
