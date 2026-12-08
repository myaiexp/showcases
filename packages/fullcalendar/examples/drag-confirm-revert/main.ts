// Confirm a Change, or Revert It
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Drag or resize an event, then keep or undo the change.' });

  const panel = stage.aside(stage.preview ? 150 : 200);
  panel.classList.add('confirm');
  const message = document.createElement('div');
  const keep = document.createElement('button');
  const undo = document.createElement('button');
  keep.textContent = 'Keep';
  undo.textContent = 'Undo';
  panel.append(message, keep, undo);
  let pending: (() => void) | null = null;
  const clear = (text: string) => {
    pending = null;
    message.textContent = text;
    keep.disabled = undo.disabled = true;
  };
  clear('No pending change');
  keep.addEventListener('click', () => clear('Saved'), { signal: stage.signal });
  undo.addEventListener(
    'click',
    () => {
      pending?.();
      clear('Reverted');
    },
    { signal: stage.signal },
  );

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      editable: true,
      events: [{ id: 'visit', title: 'Site visit', start: at(1, '10:00'), end: at(1, '12:00'), color: '#0d9488' }],
      // one handler covers drags, resizes and API edits
      eventChange: (info) => {
        pending = info.revert;
        keep.disabled = undo.disabled = false;
        message.textContent = `${info.event.title}: ${info.oldEvent.startStr.slice(5, 16)} → ${info.event.startStr.slice(5, 16)}. Keep it?`;
      },
    }),
  );
  calendar.render();

  if (stage.preview) {
    const visit = calendar.getEventById('visit')!;
    stage.every(1100, (i) => {
      if (i % 3 === 0) visit.moveDates({ days: 1, hours: 2 });
      else if (i % 3 === 2) undo.click();
    });
  }

  return stage.dispose;
}
