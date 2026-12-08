// eventAdd, eventChange, eventRemove
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Run an action, then undo it with the revert function the handler gave us.',
  });
  const undoStack: (() => void)[] = [];
  const note = (text: string, revert: () => void) => {
    undoStack.push(revert);
    stage.log(text);
    stage.say(text);
  };

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [{ id: 'launch', title: 'Launch', start: day(1), color: '#8b5cf6' }],
      eventAdd: (info) => note(`eventAdd: ${info.event.title}`, info.revert),
      // oldEvent holds the data from before the change
      eventChange: (info) => note(`eventChange: ${info.oldEvent.startStr} → ${info.event.startStr}`, info.revert),
      eventRemove: (info) => note(`eventRemove: ${info.event.title}`, info.revert),
    }),
  );
  calendar.render();

  let n = 0;
  const actions = [
    () => calendar.addEvent({ title: `Task ${++n}`, start: day(n % 5), color: '#14b8a6' }),
    () => calendar.getEventById('launch')?.moveDates({ days: 1 }),
    () => calendar.getEvents().at(-1)?.remove(),
  ];
  const undo = () => undoStack.pop()?.();
  stage.button('Add task', { onClick: () => actions[0]!() });
  stage.button('Move launch', { onClick: () => actions[1]!() });
  stage.button('Remove last', { onClick: () => actions[2]!() });
  stage.button('Revert last', { onClick: undo });
  if (stage.preview) stage.every(1500, (i) => (i % 4 === 3 ? undo() : actions[i % 3]!()));

  return stage.dispose;
}
