// Get and Set Options Live: setOption and getOption on a live calendar
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: 'today' },
      events: [
        { title: 'Sauna night', start: at(-3, '19:00') },
        { title: 'Book club', start: at(2, '18:00') },
        { title: 'Hike', start: day(4), end: day(6) },
        { title: 'Market', start: day(-1) },
      ],
    }),
  );
  calendar.render();

  // Each change goes through setOption; the readout comes back through getOption.
  const show = (): void =>
    stage.say(
      `weekends ${calendar.getOption('weekends')} · firstDay ${calendar.getOption('firstDay')} · weekNumbers ${calendar.getOption('weekNumbers')}`,
    );
  show();

  stage.toggle('weekends', { checked: true, onChange: (v) => (calendar.setOption('weekends', v), show()) });
  stage.select('firstDay', {
    options: [
      { label: 'Sunday', value: 0 },
      { label: 'Monday', value: 1 },
      { label: 'Saturday', value: 6 },
    ],
    value: 0,
    onChange: (v) => (calendar.setOption('firstDay', v), show()),
  });
  stage.toggle('weekNumbers', { checked: false, onChange: (v) => (calendar.setOption('weekNumbers', v), show()) });
  stage.select('eventColor', {
    options: [
      { label: 'theme', value: '' },
      { label: 'teal', value: '#14b8a6' },
      { label: 'orange', value: '#f97316' },
    ],
    value: '',
    onChange: (v) => calendar.setOption('eventColor', v || undefined),
  });

  // The card flips one option at a time.
  if (stage.preview) {
    const steps: (() => void)[] = [
      () => calendar.setOption('weekends', false),
      () => calendar.setOption('firstDay', 1),
      () => calendar.setOption('weekNumbers', true),
      () => calendar.setOption('eventColor', '#14b8a6'),
      () => {
        calendar.setOption('weekends', true);
        calendar.setOption('firstDay', 0);
        calendar.setOption('weekNumbers', false);
        calendar.setOption('eventColor', undefined);
      },
    ];
    stage.every(1600, (i) => (steps[i % steps.length]!(), show()));
  }

  return stage.dispose;
}
