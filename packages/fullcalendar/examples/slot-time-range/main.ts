// Slot Min and Max Time: trim the visible hours
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const RANGES = {
  'office 08-18': ['08:00', '18:00'],
  'all day': ['00:00', '24:00'],
  'evening 17-24': ['17:00', '24:00'],
  'night shift 18-26': ['18:00', '26:00'],
} as const;
type Name = keyof typeof RANGES;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick the visible hours, including a late shift that ends at 02:00.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      expandRows: true,
      allDaySlot: false,
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      events: [
        { title: 'Planning', start: at(0, '09:00'), end: at(0, '10:30'), color: '#38bdf8' },
        { title: 'Dinner service', start: at(0, '18:30'), end: at(0, '22:30'), color: '#f472b6' },
        { title: 'Close-up', start: at(0, '23:00'), end: at(1, '01:00'), color: '#a78bfa' },
      ],
    }),
  );
  calendar.render();

  const apply = (name: Name) => {
    const [min, max] = RANGES[name];
    calendar.setOption('slotMinTime', min);
    calendar.setOption('slotMaxTime', max);
    stage.say(`slotMinTime '${min}', slotMaxTime '${max}'`);
  };
  const names = Object.keys(RANGES) as Name[];
  stage.select('Hours', {
    options: names.map((value) => ({ value, label: value })),
    value: names[0]!,
    onChange: apply,
  });
  if (stage.preview) stage.every(1700, (i) => apply(names[(i + 1) % names.length]!));

  return stage.dispose;
}
