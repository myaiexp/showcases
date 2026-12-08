// Multi-Month Columns: max columns and min month width
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import multiMonthPlugin from 'fullcalendar/multimonth';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Cap the columns and raise the minimum width: the grid wraps as months run out of room.',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, multiMonthPlugin],
      initialView: 'multiMonthYear',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      multiMonthMaxColumns: 3,
      singleMonthMinWidth: 250,
      events: [
        { title: 'Design review', start: at(-8, '10:00'), end: at(-8, '11:00'), color: '#a78bfa' },
        { title: 'Launch week', start: day(-6), end: day(-2), color: '#38bdf8' },
        { title: 'Dentist', start: at(-3, '15:30'), color: '#fb7185' },
        { title: 'Team lunch', start: at(-1, '12:00'), end: at(-1, '13:00'), color: '#34d399' },
        { title: 'Stand-up', start: at(0, '09:30'), end: at(0, '09:45'), color: '#38bdf8' },
        { title: 'Client call', start: at(0, '14:00'), end: at(0, '15:00'), color: '#fbbf24' },
        { title: 'Workshop', start: at(0, '16:00'), end: at(0, '17:30'), color: '#a78bfa' },
        { title: 'Release', start: day(2), color: '#f472b6' },
        { title: 'Offsite', start: day(4), end: day(7), color: '#34d399' },
        { title: 'Budget sync', start: at(5, '11:00'), end: at(5, '12:00'), color: '#fbbf24' },
        { title: 'Retro', start: at(9, '15:00'), end: at(9, '16:00'), color: '#a78bfa' },
        { title: 'Hackday', start: day(12), color: '#38bdf8' },
        { title: 'Training', start: day(15), end: day(17), color: '#fb7185' },
      ],
    }),
  );
  calendar.render();

  const cols = stage.slider('multiMonthMaxColumns', {
    min: 1,
    max: 6,
    step: 1,
    value: 3,
    onInput: (v) => calendar.setOption('multiMonthMaxColumns', v),
  });
  stage.slider('singleMonthMinWidth', {
    min: 200,
    max: 600,
    step: 25,
    value: 250,
    onInput: (v) => calendar.setOption('singleMonthMinWidth', v),
  });
  void cols;
  if (stage.preview) {
    const steps: [number, number][] = [
      [3, 250],
      [2, 250],
      [4, 250],
      [4, 400],
    ];
    stage.every(1700, (i) => {
      const [c, w] = steps[i % steps.length]!;
      calendar.setOption('multiMonthMaxColumns', c);
      calendar.setOption('singleMonthMinWidth', w);
      stage.say(`multiMonthMaxColumns: ${c}, singleMonthMinWidth: ${w}`);
    });
  }

  return stage.dispose;
}
