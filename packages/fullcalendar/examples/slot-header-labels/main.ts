// Slot Header Labels: label interval and format
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const LABELS = {
  'hourly, 12h': {
    interval: '01:00',
    format: { hour: 'numeric', minute: '2-digit', omitZeroMinute: true, meridiem: 'short' },
  },
  'hourly, 24h': { interval: '01:00', format: { hour: '2-digit', minute: '2-digit', hour12: false } },
  'every 30 min': { interval: '00:30', format: { hour: 'numeric', minute: '2-digit', meridiem: false } },
  'every 2 hours': { interval: '02:00', format: { hour: 'numeric', meridiem: 'lowercase' } },
} as const;
type Name = keyof typeof LABELS;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Fifteen-minute slots; choose how often and how they are labelled.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      slotDuration: '00:15:00',
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      allDaySlot: false,
      slotHeaderInterval: LABELS['hourly, 12h'].interval,
      slotHeaderFormat: LABELS['hourly, 12h'].format,
      events: [
        { title: 'Intake', start: at(0, '09:00'), end: at(0, '09:45'), color: '#38bdf8' },
        { title: 'Consult', start: at(0, '11:00'), end: at(0, '12:00'), color: '#a78bfa' },
      ],
    }),
  );
  calendar.render();

  const apply = (name: Name) => {
    calendar.setOption('slotHeaderInterval', LABELS[name].interval);
    calendar.setOption('slotHeaderFormat', LABELS[name].format);
    stage.say(`slotHeaderInterval '${LABELS[name].interval}'`);
  };
  const names = Object.keys(LABELS) as Name[];
  stage.select('Labels', {
    options: names.map((value) => ({ value, label: value })),
    value: names[0]!,
    onChange: apply,
  });
  if (stage.preview) stage.every(1700, (i) => apply(names[(i + 1) % names.length]!));

  return stage.dispose;
}
