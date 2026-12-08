// Habit Heatmap: day cells shaded by practice minutes through day-cell render hooks
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { seeded } from '../../shared/dates.ts';
import './style.css';

const key = (d: Date): string => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// Minutes of practice for the past 120 days, seeded so every visit shows the same habit.
function practiceLog(): Map<string, number> {
  const rand = seeded(7);
  const log = new Map<string, number>();
  const d = new Date();
  for (let i = 0; i < 120; i++) {
    const r = rand();
    log.set(key(d), r < 0.2 ? 0 : Math.round(10 + r * r * 80));
    d.setDate(d.getDate() - 1);
  }
  return log;
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const log = practiceLog();
  const level = (m: number): number => (m === 0 ? 0 : m < 25 ? 1 : m < 45 ? 2 : m < 65 ? 3 : 4);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: 'today' },
      fixedWeekCount: false,
      // The cell's class comes from the data: five heat levels, and nothing for future days.
      dayCellClass: (info) => {
        const minutes = log.get(key(info.date));
        return minutes === undefined || info.isFuture ? '' : `heat heat-${level(minutes)}`;
      },
      // Beside the day number, the minutes logged that day.
      dayCellTopContent: (info) => {
        const minutes = log.get(key(info.date));
        const num = document.createElement('span');
        num.textContent = info.dayNumberText;
        if (minutes === undefined || info.isFuture) return { domNodes: [num] };
        const mins = document.createElement('small');
        mins.className = 'mins';
        mins.textContent = minutes ? `${minutes}′` : '–';
        return { domNodes: [mins, num] };
      },
    }),
  );
  calendar.render();
  const total = [...log.values()].slice(0, 30).reduce((a, b) => a + b, 0);
  stage.say(`${Math.round(total / 60)} hours in the last 30 days`);

  if (stage.preview) stage.every(2400, (i) => (i % 4 === 3 ? calendar.today() : calendar.prev()));

  return stage.dispose;
}
