// Events Linked by groupId: shift one lecture and its siblings follow
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'One call moves the Algebra lecture, and its linked sessions move with it.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      events: [
        {
          id: 'alg1',
          groupId: 'algebra',
          title: 'Algebra',
          start: at(0, '09:00'),
          end: at(0, '10:30'),
          color: '#6366f1',
        },
        {
          id: 'alg2',
          groupId: 'algebra',
          title: 'Algebra',
          start: at(2, '09:00'),
          end: at(2, '10:30'),
          color: '#6366f1',
        },
        {
          id: 'alg3',
          groupId: 'algebra',
          title: 'Algebra',
          start: at(4, '09:00'),
          end: at(4, '10:30'),
          color: '#6366f1',
        },
        { id: 'chem', title: 'Chemistry', start: at(1, '11:00'), end: at(1, '12:30'), color: '#f97316' },
      ],
    }),
  );
  calendar.render();

  const lecture = calendar.getEventById('alg1')!;
  const slide = (hours: number) => {
    lecture.moveDates({ hours });
    stage.say(`moveDates(${hours} h): all 3 moved`);
  };
  stage.button('Algebra +1 h', { onClick: () => slide(1) });
  stage.button('Algebra -1 h', { onClick: () => slide(-1) });
  if (stage.preview) stage.every(1500, (i) => slide(i % 6 < 3 ? 1 : -1));

  return stage.dispose;
}
