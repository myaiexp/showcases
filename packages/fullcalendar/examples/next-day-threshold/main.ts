// nextDayThreshold for Overnight Events
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

const THRESHOLDS = ['00:00', '03:00', '09:00'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Short overruns past midnight stop spilling onto the next day as the threshold grows.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      nextDayThreshold: '00:00',
      eventDisplay: 'block',
      events: [
        { title: 'Bar, ends 00:30', start: at(0, '20:00'), end: at(1, '00:30'), color: '#7c3aed' },
        { title: 'Server, ends 02:30', start: at(2, '22:00'), end: at(3, '02:30'), color: '#0891b2' },
        { title: 'Night shift, ends 07:00', start: at(4, '21:00'), end: at(5, '07:00'), color: '#be185d' },
      ],
    }),
  );
  calendar.render();

  const apply = (t: string) => {
    calendar.setOption('nextDayThreshold', t);
    stage.say(`nextDayThreshold: '${t}'`);
  };
  stage.select('nextDayThreshold', { options: THRESHOLDS.map((t) => ({ value: t, label: t })), onChange: apply });
  if (stage.preview) stage.every(1800, (i) => apply(THRESHOLDS[(i + 1) % THRESHOLDS.length]!));

  return stage.dispose;
}
