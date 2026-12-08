// Add Events with addEvent: each call returns the Event Object it created
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const NAMES = ['Haircut', 'Piano lesson', 'Vet visit', 'Physio', 'Eye test', 'Car service'];
const COLORS = ['#6366f1', '#f97316', '#10b981', '#ec4899', '#eab308', '#06b6d4'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Each click adds the next appointment with addEvent.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '09:00',
      slotMaxTime: '17:00',
      expandRows: true,
      allDaySlot: false,
    }),
  );
  calendar.render();

  let n = 0;
  const add = () => {
    const i = n++ % NAMES.length;
    const hour = 9 + ((i * 2) % 7);
    // addEvent parses the plain object and returns the new Event Object
    const event = calendar.addEvent({
      id: `appt-${n}`,
      title: NAMES[i],
      start: at((i % 5) - new Date().getDay() + 1, `${String(hour).padStart(2, '0')}:00`),
      end: at((i % 5) - new Date().getDay() + 1, `${String(hour + 1).padStart(2, '0')}:00`),
      color: COLORS[i],
    });
    stage.say(`addEvent → ${event?.title} (${calendar.getEvents().length} on the calendar)`);
    stage.log(`added ${event?.id}: ${event?.title}`);
    if (n > 6) calendar.getEvents()[0]?.remove();
  };
  stage.button('Add appointment', { onClick: add });
  add();
  if (stage.preview) stage.every(1200, add);

  return stage.dispose;
}
