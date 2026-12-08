// Constrain Dragging: business hours, an availability group or a plain window
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

type Mode = 'none' | 'businessHours' | 'group' | 'window';
const MODES: Mode[] = ['none', 'businessHours', 'group', 'window'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The task is draggable; choose where it may go.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '07:00',
      slotMaxTime: '19:00',
      expandRows: true,
      editable: true,
      businessHours: { daysOfWeek: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '16:00' },
      events: [
        // events that share a groupId can be the constraint: availability here is Wed 13-18
        { groupId: 'open', start: at(2, '13:00'), end: at(2, '18:00'), display: 'background', color: '#22c55e' },
        { id: 'task', title: 'Task', start: at(1, '10:00'), end: at(1, '11:00'), color: '#6366f1' },
      ],
    }),
  );
  calendar.render();

  const apply = (mode: Mode) => {
    const value =
      mode === 'none'
        ? undefined
        : mode === 'businessHours'
          ? 'businessHours'
          : mode === 'group'
            ? 'open'
            : { startTime: '10:00', endTime: '14:00', daysOfWeek: [1, 2, 3] };
    calendar.setOption('eventConstraint', value);
    stage.say(`eventConstraint: ${mode === 'none' ? 'unset' : JSON.stringify(value)}`);
  };
  stage.select('eventConstraint', { options: MODES.map((m) => ({ value: m, label: m })), onChange: apply });
  if (stage.preview) {
    const task = calendar.getEventById('task')!;
    const spots: [number, string, string][] = [
      [1, '10:00', '11:00'],
      [2, '14:00', '16:00'],
      [3, '11:00', '12:00'],
      [2, '15:00', '17:00'],
    ];
    stage.every(1600, (i) => {
      apply(MODES[(i + 1) % MODES.length]!);
      const [d, from, to] = spots[i % spots.length]!;
      task.setDates(at(d, from), at(d, to));
    });
  }

  return stage.dispose;
}
