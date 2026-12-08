// Conference Agenda: a list view whose rows are built from DOM nodes with speaker and room
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import listPlugin from 'fullcalendar/list';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

const TRACK = { Web: '#38bdf8', Data: '#a78bfa', Design: '#f472b6', Keynote: '#fbbf24' };
type Track = keyof typeof TRACK;

// [day, start, end, title, speaker, room, track]
const TALKS: [number, string, string, string, string, string, Track][] = [
  [0, '09:00', '10:00', 'Opening keynote', 'Ilona Virtanen', 'Main hall', 'Keynote'],
  [0, '10:30', '11:15', 'Islands, not apps', 'Matti Korhonen', 'Room A', 'Web'],
  [0, '10:30', '11:15', 'Type scales that breathe', 'Sara Lind', 'Room B', 'Design'],
  [0, '13:00', '13:45', 'Columnar data in the browser', 'Jonas Berg', 'Room C', 'Data'],
  [0, '14:00', '14:45', 'Temporal, finally', 'Aino Mäkelä', 'Room A', 'Web'],
  [1, '09:00', '09:45', 'Colour for dark interfaces', 'Lea Nieminen', 'Room B', 'Design'],
  [1, '10:00', '10:45', 'Streaming joins', 'Pekka Salo', 'Room C', 'Data'],
  [1, '11:00', '11:45', 'The cost of a re-render', 'Kaisa Heikkinen', 'Room A', 'Web'],
  [1, '15:00', '16:00', 'Panel: shipping small', 'Various', 'Main hall', 'Keynote'],
  [2, '09:30', '10:15', 'Motion with meaning', 'Eero Laine', 'Room B', 'Design'],
  [2, '10:30', '11:15', 'Sketching with SQL', 'Noora Aalto', 'Room C', 'Data'],
  [2, '13:00', '14:00', 'Closing keynote', 'Ville Hakala', 'Main hall', 'Keynote'],
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, listPlugin],
      // A list view three days long: the whole conference on one page.
      views: { listConference: { type: 'list', duration: { days: 3 } } },
      buttons: { listConference: { text: 'All days' } },
      initialView: stage.preview ? 'listDay' : 'listConference',
      initialDate: at(1, '00:00'),
      headerToolbar: { left: 'prev,next', center: 'title', right: 'listDay,listConference' },
      listDayFormat: { weekday: 'long' },
      listDayAltFormat: { month: 'long', day: 'numeric' },
      events: TALKS.map(([d, from, to, title, speaker, room, track]) => ({
        title,
        start: at(1 + d, from),
        end: at(1 + d, to),
        color: TRACK[track],
        extendedProps: { speaker, room, track },
      })),
      // Each row: title and speaker stacked, then a room chip in the track's colour.
      eventContent: (info) => {
        const { speaker, room, track } = info.event.extendedProps as { speaker: string; room: string; track: Track };
        const text = document.createElement('div');
        text.className = 'talk';
        const title = document.createElement('strong');
        title.textContent = info.event.title;
        const who = document.createElement('span');
        who.textContent = speaker;
        text.append(title, who);
        const chip = document.createElement('span');
        chip.className = 'room';
        chip.textContent = room;
        chip.style.setProperty('--track', TRACK[track]);
        return { domNodes: [text, chip] };
      },
    }),
  );
  calendar.render();

  // The card steps through the three days.
  if (stage.preview) stage.every(2500, (i) => (i % 3 === 2 ? calendar.gotoDate(at(1, '00:00')) : calendar.next()));

  return stage.dispose;
}
