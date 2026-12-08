// Drag In Tasks: backlog chips that become events when dropped
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin, { Draggable } from 'fullcalendar/interaction';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, weekday } from '../../shared/dates.ts';
import './style.css';

const TASKS = [
  { title: 'Write release notes', duration: '01:00', color: '#f43f5e' },
  { title: 'Fix login bug', duration: '02:00', color: '#f97316' },
  { title: 'Review PRs', duration: '00:45', color: '#8b5cf6' },
  { title: 'Plan Q3 roadmap', duration: '01:30', color: '#0ea5e9' },
  { title: 'Interview prep', duration: '01:00', color: '#10b981' },
  { title: 'Update docs', duration: '01:30', color: '#eab308' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Drag a task from the backlog onto the week.' });

  // The backlog: one chip per task, in a column beside the calendar.
  const backlog = stage.aside(200);
  const heading = document.createElement('strong');
  heading.textContent = 'Backlog';
  backlog.append(heading);
  for (const task of TASKS) {
    const chip = document.createElement('div');
    chip.className = 'task';
    chip.textContent = `${task.title} · ${task.duration}`;
    chip.style.setProperty('--task', task.color);
    chip.dataset.title = task.title;
    backlog.append(chip);
  }

  // One Draggable on the container; itemSelector picks the chips, eventData describes each drop.
  stage.own(
    new Draggable(backlog, {
      itemSelector: '.task',
      eventData: (chip) => {
        const task = TASKS.find((t) => t.title === chip.dataset.title)!;
        return { title: task.title, duration: task.duration, color: task.color };
      },
    }),
  );

  const mon = weekday(1);
  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: 'today' },
      weekends: false,
      slotMinTime: '08:00',
      slotMaxTime: '17:00',
      expandRows: true,
      allDaySlot: false,
      editable: true,
      events: [
        { title: 'Stand-up', daysOfWeek: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '09:15', color: '#64748b' },
        { title: 'Lunch', daysOfWeek: [1, 2, 3, 4, 5], startTime: '12:00', endTime: '13:00', color: '#334155' },
      ],
      // Fires for drops that carry event data: the new event exists, so the chip can go.
      eventReceive: (info) => {
        backlog.querySelector(`[data-title="${info.event.title}"]`)?.remove();
        stage.log(`eventReceive: ${info.event.title} at ${info.event.start?.toLocaleString()}`);
      },
      drop: (info) => stage.log(`drop: ${info.draggedEl.dataset.title} on ${info.dateStr}`),
    }),
  );
  calendar.render();

  // A card cannot drag: it schedules the chips one by one with addEvent, as a drop would.
  if (stage.preview) {
    // Where each task lands, sized to its duration.
    const slots: [number, string, string][] = [
      [0, '10:00', '11:00'],
      [1, '13:30', '15:30'],
      [2, '09:30', '10:15'],
      [3, '14:00', '15:30'],
      [4, '10:00', '11:00'],
      [2, '14:00', '15:30'],
    ];
    stage.every(1500, (i) => {
      const n = i % (TASKS.length + 2);
      if (n === TASKS.length) {
        // Start over: clear the scheduled tasks and bring every chip back.
        for (const e of calendar.getEvents()) if (e.extendedProps.task) e.remove();
        backlog.querySelectorAll('.task').forEach((c) => c.classList.remove('done'));
      }
      if (n >= TASKS.length) return;
      const task = TASKS[n]!;
      const [d, from, to] = slots[n]!;
      calendar.addEvent({
        title: task.title,
        start: at(mon + d, from),
        end: at(mon + d, to),
        color: task.color,
        extendedProps: { task: true },
      });
      backlog.querySelector(`[data-title="${task.title}"]`)?.classList.add('done');
    });
  }

  return stage.dispose;
}
