// Drag a Recurring Series with groupId
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Drag a Thursday "Blue" event: all of them move. A "Red" one moves alone.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '09:00',
      slotMaxTime: '15:00',
      expandRows: true,
      editable: true,
      events: [
        // groupId: recurrent events in this group move together
        {
          groupId: 'blueEvents',
          title: 'Blue (grouped)',
          daysOfWeek: [1, 4],
          startTime: '10:45',
          endTime: '12:15',
          color: '#3b82f6',
        },
        { title: 'Red (alone)', daysOfWeek: [2, 5], startTime: '11:00', endTime: '11:45', color: '#ef4444' },
      ],
      eventDrop: (info) =>
        stage.log(
          `eventDrop: ${info.event.title} moved by ${info.delta.days}d ${info.delta.milliseconds / 3600000}h, ${info.relatedEvents.length} related`,
        ),
    }),
  );
  calendar.render();

  // A card cannot drag, so the API stands in: moving one grouped occurrence moves them all.
  if (stage.preview) {
    stage.every(1800, (i) => {
      const blue = calendar.getEvents().find((e) => e.groupId === 'blueEvents');
      blue?.moveDates({ hours: i % 4 < 2 ? 1 : -1 });
      stage.say('one blue event moved, all moved');
    });
  }

  return stage.dispose;
}
