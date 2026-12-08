// Transform Event Data
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

// The shape the "server" speaks: not an event at all.
interface Booking {
  guest: string;
  day: number;
  from: string;
  mins: number;
  status: 'confirmed' | 'pending' | 'cancelled';
}
const BOOKINGS: Booking[] = [
  { guest: 'Lehtonen', day: 0, from: '09:00', mins: 90, status: 'confirmed' },
  { guest: 'Virtanen', day: 0, from: '11:30', mins: 45, status: 'pending' },
  { guest: 'Koskinen', day: 1, from: '10:00', mins: 60, status: 'cancelled' },
  { guest: 'Mäkinen', day: 1, from: '13:00', mins: 120, status: 'confirmed' },
  { guest: 'Salo', day: 2, from: '09:30', mins: 30, status: 'pending' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The cancelled booking never reaches the calendar.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '15:00',
      expandRows: true,
      events: BOOKINGS as unknown as never[],
      // Called once per record: return an event object, or false to discard the record.
      eventDataTransform: (raw) => {
        const b = raw as unknown as Booking;
        // The docs allow false, the type says EventInput: cast.
        if (b.status === 'cancelled') return false as never;
        const start = new Date(at(b.day, b.from));
        return {
          title: `${b.guest} (${b.status})`,
          start,
          end: new Date(start.getTime() + b.mins * 60000),
          color: b.status === 'confirmed' ? '#22c55e' : '#f59e0b',
        };
      },
    }),
  );
  calendar.render();
  stage.say(`${BOOKINGS.length} records in, ${calendar.getEvents().length} events out`);

  return stage.dispose;
}
