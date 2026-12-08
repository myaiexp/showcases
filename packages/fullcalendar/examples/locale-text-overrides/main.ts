// Locale Text Overrides: replace single UI strings
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import listPlugin from 'fullcalendar/list';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

const TEAM_WORDS = {
  todayText: 'Right now',
  allDayText: 'All day',
  weekTextShort: 'Wk',
  moreLinkText: 'more',
  noEventsText: 'Nothing planned',
} as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Toggle the overrides: only the strings you set change, everything else stays English.',
  });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin, listPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { start: 'prev,next today', center: 'title', end: 'timeGridWeek,listWeek' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      weekNumbers: true,
      ...TEAM_WORDS,
      events: [
        { title: 'Stand-up', start: at(mon, '09:30'), end: at(mon, '09:45'), color: '#38bdf8' },
        { title: 'Planning', start: at(mon, '10:00'), end: at(mon, '12:00'), color: '#a78bfa' },
        { title: 'Lunch & learn', start: at(mon + 1, '12:00'), end: at(mon + 1, '13:00'), color: '#34d399' },
        { title: 'Design crit', start: at(mon + 1, '14:00'), end: at(mon + 1, '15:30'), color: '#f472b6' },
        { title: 'Client call', start: at(mon + 2, '09:00'), end: at(mon + 2, '10:00'), color: '#fbbf24' },
        { title: 'Pairing', start: at(mon + 2, '13:00'), end: at(mon + 2, '16:00'), color: '#38bdf8' },
        { title: '1:1', start: at(mon + 3, '11:00'), end: at(mon + 3, '11:30'), color: '#fb7185' },
        { title: 'Review', start: at(mon + 3, '15:00'), end: at(mon + 3, '16:00'), color: '#a78bfa' },
        { title: 'Demo day', start: at(mon + 4, '14:00'), end: at(mon + 4, '16:30'), color: '#34d399' },
        { title: 'Team offsite', start: day(mon + 4), allDay: true, color: '#fbbf24' },
      ],
    }),
  );
  calendar.render();

  const apply = (on: boolean) => {
    // Set back to the English defaults to undo the overrides.
    calendar.setOption('todayText', on ? TEAM_WORDS.todayText : 'Today');
    calendar.setOption('allDayText', on ? 'Whole day' : 'All-day');
    calendar.setOption('weekTextShort', on ? 'Week' : 'W');
    stage.say(on ? 'todayText: "Right now", allDayText: "Whole day", weekTextShort: "Week"' : 'English defaults');
  };
  stage.toggle('Team vocabulary', { checked: true, onChange: apply });
  if (stage.preview) stage.every(1800, (i) => apply(i % 2 === 1));

  return stage.dispose;
}
