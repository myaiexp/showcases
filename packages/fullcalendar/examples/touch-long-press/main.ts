// Touch Long-Press Delays
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'On a phone: hold an event for its delay to drag it, or hold an empty slot to select. A mouse is never delayed.',
  });

  const panel = stage.aside(stage.preview ? 150 : 200);
  panel.classList.add('delays');
  const bars = (['event', 'select'] as const).map((kind) => {
    const row = document.createElement('div');
    const label = document.createElement('span');
    const bar = document.createElement('div');
    bar.className = 'bar';
    const fill = document.createElement('i');
    bar.append(fill);
    row.append(label, bar);
    panel.append(row);
    return { kind, label, fill };
  });
  const show = (event: number, select: number) => {
    const values = { event, select };
    for (const b of bars) {
      b.label.textContent = `${b.kind}: ${values[b.kind]} ms`;
      b.fill.style.width = `${Math.min(100, values[b.kind] / 20)}%`;
    }
  };

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      editable: true,
      selectable: true,
      // one delay for both gestures, then a faster one just for events
      longPressDelay: 1000,
      eventLongPressDelay: 400,
      events: [{ title: 'Hold me', start: at(1, '10:00'), end: at(1, '11:30'), color: '#f97316' }],
      select: (info) => stage.log(`select: ${info.startStr.slice(5, 16)} to ${info.endStr.slice(11, 16)}`),
    }),
  );
  calendar.render();

  const apply = (event: number, select: number) => {
    calendar.setOption('eventLongPressDelay', event);
    calendar.setOption('selectLongPressDelay', select);
    show(event, select);
  };
  let ev = 400;
  let sel = 1000;
  show(ev, sel);
  stage.slider('eventLongPressDelay', {
    min: 0,
    max: 2000,
    step: 100,
    value: ev,
    format: (v) => `${v} ms`,
    onInput: (v) => apply((ev = v), sel),
  });
  stage.slider('selectLongPressDelay', {
    min: 0,
    max: 2000,
    step: 100,
    value: sel,
    format: (v) => `${v} ms`,
    onInput: (v) => apply(ev, (sel = v)),
  });
  if (stage.preview) {
    stage.every(1300, (i) => {
      apply(200 + ((i * 400) % 1800), 2000 - ((i * 400) % 1800));
      calendar.select(at(i % 5, '13:00'), at(i % 5, '14:30'));
    });
  }

  return stage.dispose;
}
