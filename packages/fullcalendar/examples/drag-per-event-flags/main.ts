// Per-Event and Per-Source Editable
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Only the unlocked events move. Use the button to lock and unlock the first one.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      editable: true,
      eventSources: [
        {
          events: [
            { id: 'free', title: 'Free to edit', start: at(0, '09:00'), end: at(0, '10:30'), color: '#10b981' },
            {
              title: 'Move-only',
              start: at(1, '11:00'),
              end: at(1, '12:30'),
              color: '#6366f1',
              durationEditable: false,
            },
            {
              title: 'Resize-only',
              start: at(2, '13:00'),
              end: at(2, '14:30'),
              color: '#f59e0b',
              startEditable: false,
            },
          ],
        },
        // a whole source can be locked: its events inherit editable: false
        {
          editable: false,
          color: '#64748b',
          events: [{ title: 'Locked (source)', start: at(3, '10:00'), end: at(3, '11:30') }],
        },
      ],
      eventContent: (info) => {
        const e = info.event;
        const div = document.createElement('div');
        const locked = e.startEditable === false && e.durationEditable === false;
        div.textContent = `${locked ? '🔒 ' : ''}${e.title}`;
        return { domNodes: [div] };
      },
    }),
  );
  calendar.render();

  const free = calendar.getEventById('free')!;
  const lock = () => {
    const now = free.startEditable !== false;
    free.setProp('editable', !now ? true : false);
    stage.say(`setProp('editable', ${!now})`);
  };
  stage.button('Lock / unlock first event', { onClick: lock });
  if (stage.preview) stage.every(1800, lock);

  return stage.dispose;
}
