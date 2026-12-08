// Team Week: meetings that drag and resize inside office hours
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

// One colour per team; every event of a team carries it.
const TEAM = { design: '#a78bfa', eng: '#38bdf8', sales: '#fbbf24', people: '#34d399' };

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Drag a meeting to another slot or stretch it from its bottom edge. It snaps back outside office hours.',
  });
  const mon = weekday(1);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next today', center: 'title', right: 'timeGridWeek,timeGridDay' },
      weekends: false,
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      expandRows: true,
      nowIndicator: true,
      // Mon–Fri 9–5 is shaded as office hours, and meetings may only be moved inside it.
      businessHours: { daysOfWeek: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '17:00' },
      eventConstraint: 'businessHours',
      editable: true,
      events: [
        // Repeats every weekday: daysOfWeek with a start and end time, no dates.
        {
          title: 'Stand-up',
          daysOfWeek: [1, 2, 3, 4, 5],
          startTime: '09:30',
          endTime: '09:45',
          color: TEAM.eng,
          editable: false,
        },
        { title: 'Company offsite', start: day(mon + 4), allDay: true, color: TEAM.people },
        { id: 'review', title: 'Design review', start: at(mon, '10:00'), end: at(mon, '11:30'), color: TEAM.design },
        { title: 'Sprint planning', start: at(mon, '13:00'), end: at(mon, '15:00'), color: TEAM.eng },
        { title: 'Pipeline sync', start: at(mon + 1, '11:00'), end: at(mon + 1, '12:00'), color: TEAM.sales },
        { title: '1:1 Aino', start: at(mon + 1, '14:00'), end: at(mon + 1, '14:30'), color: TEAM.people },
        { title: 'Pairing', start: at(mon + 2, '10:00'), end: at(mon + 2, '12:30'), color: TEAM.eng },
        { title: 'Customer call', start: at(mon + 2, '15:00'), end: at(mon + 2, '16:00'), color: TEAM.sales },
        { title: 'Hiring panel', start: at(mon + 3, '09:00'), end: at(mon + 3, '10:30'), color: TEAM.people },
        { title: 'Prototype test', start: at(mon + 3, '13:30'), end: at(mon + 3, '16:00'), color: TEAM.design },
        { title: 'Demo', start: at(mon + 4, '15:00'), end: at(mon + 4, '16:30'), color: TEAM.eng },
      ],
      eventDrop: (info) => stage.log(`eventDrop: ${info.event.title} → ${info.event.start?.toLocaleString()}`),
      eventResize: (info) =>
        stage.log(`eventResize: ${info.event.title} now ends ${info.event.end?.toLocaleTimeString()}`),
    }),
  );
  calendar.render();

  // A card has no pointer: it moves the design review around the week through the API.
  if (stage.preview) {
    const slots: [number, string, string][] = [
      [mon + 1, '09:00', '10:30'],
      [mon + 2, '13:00', '14:30'],
      [mon + 4, '10:00', '11:30'],
      [mon, '10:00', '11:30'],
    ];
    let i = 0;
    stage.every(1800, () => {
      const [d, from, to] = slots[i++ % slots.length]!;
      calendar.getEventById('review')?.setDates(at(d, from), at(d, to));
    });
  }

  return stage.dispose;
}
