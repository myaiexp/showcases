// Async Events and a Loading Indicator
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Each navigation takes a moment to "load" its events.' });

  const pill = stage.aside(stage.preview ? 110 : 130);
  pill.className += ' loader';
  pill.textContent = 'idle';

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '17:00',
      expandRows: true,
      // returning a Promise replaces successCallback and failureCallback
      events: async (info: { start: Date }) => {
        await stage.wait(900);
        const offset = Math.round((info.start.getTime() - Date.now()) / 86400000);
        return [
          { title: 'Loaded A', start: at(offset + 1, '09:30'), end: at(offset + 1, '11:00'), color: '#8b5cf6' },
          { title: 'Loaded B', start: at(offset + 3, '13:00'), end: at(offset + 3, '15:00'), color: '#f97316' },
        ];
      },
      // true when fetching starts, false when every source has finished
      loading: (isLoading) => {
        pill.textContent = isLoading ? 'loading…' : 'idle';
        pill.classList.toggle('busy', isLoading);
        stage.log(`loading(${isLoading})`);
      },
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(2500, () => calendar.next());

  return stage.dispose;
}
