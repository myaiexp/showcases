// Duration Formats: four spellings of 20 minutes
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const INPUTS = {
  'object: minutes': { minutes: 20 },
  'object: hours + minutes': { hours: 0, minutes: 20 },
  'string hh:mm': '00:20',
  'string hh:mm:ss': '00:20:00',
} as const;
type Input = keyof typeof INPUTS;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Four spellings of 20 minutes; the grid is identical for all of them.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      slotMinTime: '08:00',
      slotMaxTime: '14:00',
      slotDuration: INPUTS['object: minutes'],
      events: [{ title: 'Deep work', start: at(0, '09:00'), end: at(0, '11:30'), color: '#a78bfa' }],
    }),
  );
  calendar.render();

  const apply = (name: Input) => {
    calendar.setOption('slotDuration', INPUTS[name]);
    stage.say(`slotDuration: ${JSON.stringify(INPUTS[name])}`);
  };
  const names = Object.keys(INPUTS) as Input[];
  stage.select('slotDuration input', {
    options: names.map((value) => ({ value, label: value })),
    value: names[0]!,
    onChange: apply,
  });
  if (stage.preview) stage.every(1700, (i) => apply(names[(i + 1) % names.length]!));

  return stage.dispose;
}
