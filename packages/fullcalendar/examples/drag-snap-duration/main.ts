// Snap Duration
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const SNAPS = ['00:05', '00:15', '00:30', '01:00'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Drag the event up and down and watch where it lands.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridDay',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '14:00',
      slotDuration: '00:30',
      expandRows: true,
      editable: true,
      snapDuration: '00:15',
      events: [{ id: 'cut', title: 'Haircut', start: at(0, '09:00'), end: at(0, '09:45'), color: '#ec4899' }],
      eventDrop: (i) => stage.log(`eventDrop: starts ${i.event.start!.toLocaleTimeString([], { timeStyle: 'short' })}`),
    }),
  );
  calendar.render();

  const apply = (snap: string) => {
    calendar.setOption('snapDuration', snap);
    stage.say(`snapDuration: ${snap}`);
  };
  stage.select('snapDuration', {
    options: SNAPS.map((s) => ({ value: s, label: s })),
    value: '00:15',
    onChange: apply,
  });
  // The card moves the event by one snap per tick, so the step size is what snapDuration means.
  if (stage.preview) {
    const cut = calendar.getEventById('cut')!;
    stage.every(1300, (i) => {
      const snap = SNAPS[Math.floor(i / 4) % SNAPS.length]!;
      apply(snap);
      const [h, m] = snap.split(':').map(Number);
      cut.moveDates({ minutes: (i % 4 < 2 ? 1 : -1) * (h! * 60 + m!) });
    });
  }

  return stage.dispose;
}
