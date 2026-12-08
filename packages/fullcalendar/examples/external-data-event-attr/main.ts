// External Items with data-event
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin, { Draggable } from 'fullcalendar/interaction';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

const MEALS = [
  { title: 'Breakfast prep', duration: '00:45', color: '#f59e0b' },
  { title: 'Batch cooking', duration: '02:00', color: '#10b981' },
  { title: 'Grocery run', duration: '01:00', color: '#3b82f6' },
  { title: 'Meal plan review', duration: '00:30', color: '#a855f7' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Drag a chore onto the week. Each chip holds its event as JSON in data-event.',
  });

  const list = stage.aside(stage.preview ? 150 : 190);
  for (const meal of MEALS) {
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.textContent = `${meal.title} · ${meal.duration}`;
    chip.style.setProperty('--chip', meal.color);
    // the whole event as JSON: it must be valid JSON, with double-quoted names
    chip.dataset.event = JSON.stringify(meal);
    list.append(chip);
  }
  // no eventData option: Draggable falls back to each element's data-event
  stage.own(new Draggable(list, { itemSelector: '.chip' }));

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '07:00',
      slotMaxTime: '15:00',
      expandRows: true,
      allDaySlot: false,
      editable: true,
      eventReceive: (info) => stage.log(`eventReceive: ${info.event.title}, ${info.event.startStr.slice(5, 16)}`),
    }),
  );
  calendar.render();

  // A card drops the chips for you, one per tick.
  if (stage.preview) {
    stage.every(1400, (i) => {
      const n = i % (MEALS.length + 1);
      if (n === MEALS.length) {
        calendar.getEvents().forEach((e) => e.remove());
        return;
      }
      const m = MEALS[n]!;
      const hour = 7 + n * 2;
      calendar.addEvent({
        title: m.title,
        color: m.color,
        start: at(n % 4, `${String(hour).padStart(2, '0')}:00`),
        duration: m.duration,
      });
    });
  }

  return stage.dispose;
}
