// Accept Only Some Draggables: dropAccept as a selector or a function
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin, { Draggable } from 'fullcalendar/interaction';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

const TICKETS = [
  { title: 'Outage follow-up', urgent: true },
  { title: 'Rename button', urgent: false },
  { title: 'Security patch', urgent: true },
  { title: 'Update footer', urgent: false },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Only urgent tickets can be dropped on the calendar.' });

  const list = stage.aside(stage.preview ? 150 : 190);
  for (const t of TICKETS) {
    const chip = document.createElement('div');
    chip.className = t.urgent ? 'ticket urgent' : 'ticket';
    chip.textContent = t.title;
    list.append(chip);
  }
  stage.own(
    new Draggable(list, {
      itemSelector: '.ticket',
      eventData: (chip) => ({ title: chip.textContent, duration: '01:00' }),
    }),
  );

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      allDaySlot: false,
      // a CSS selector; a function of the dragged element works too
      dropAccept: '.urgent',
      eventReceive: (info) => stage.log(`eventReceive: ${info.event.title}`),
    }),
  );
  calendar.render();

  const apply = (mode: 'selector' | 'function') => {
    calendar.setOption(
      'dropAccept',
      mode === 'selector'
        ? '.urgent'
        : (el: HTMLElement) => el.classList.contains('urgent') && el.textContent!.length < 17,
    );
    stage.say(mode === 'selector' ? "dropAccept: '.urgent'" : 'dropAccept: function(el)');
  };
  stage.select('dropAccept', {
    options: [
      { value: 'selector', label: "'.urgent' selector" },
      { value: 'function', label: 'function (urgent and short)' },
    ],
    onChange: apply,
  });
  // A card drops only the chips the rule accepts.
  if (stage.preview) {
    stage.every(1500, (i) => {
      const urgent = TICKETS.filter((t) => t.urgent);
      if (i % 3 === 2) {
        calendar.getEvents().forEach((e) => e.remove());
        return;
      }
      const t = urgent[i % 3]!;
      calendar.addEvent({ title: t.title, start: at(i % 5, '10:00'), duration: '01:00', color: '#ef4444' });
      stage.say(`accepted: ${t.title}`);
    });
  }

  return stage.dispose;
}
