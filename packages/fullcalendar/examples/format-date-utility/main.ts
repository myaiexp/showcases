// formatDate and formatRange: standalone formatters with locale and zone
import { Calendar, formatDate, formatRange } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

const LOCALES = ['en', 'fi', 'de', 'ja', 'es'];
const ZONES = ['UTC', 'Europe/Helsinki', 'America/New_York'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'The panel is formatDate and formatRange called with the chosen locale and time zone.',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { start: 'prev,next', center: 'title', end: '' },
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

  const panel = stage.aside(300);
  let locale = 'fi';
  let timeZone = 'Europe/Helsinki';
  const paint = () => {
    const start = at(0, '14:30');
    const rows: [string, string][] = [
      [
        'long date',
        formatDate(start, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', locale, timeZone }),
      ],
      [
        'time + zone',
        formatDate(`${day(0)}T12:00:00Z`, {
          hour: 'numeric',
          minute: '2-digit',
          timeZoneName: 'short',
          locale,
          timeZone,
        }),
      ],
      ['week number', formatDate(start, { week: 'long', locale, timeZone })],
      ['range', formatRange(day(1), day(6), { month: 'short', day: 'numeric', locale, timeZone })],
      // An all-day event's end is the day after its last day; isEndExclusive prints the last day itself.
      [
        'exclusive end',
        formatRange(day(1), day(6), { month: 'short', day: 'numeric', locale, timeZone, isEndExclusive: true }),
      ],
      [
        'time range',
        formatRange(at(0, '09:00'), at(0, '10:30'), { hour: 'numeric', minute: '2-digit', locale, timeZone }),
      ],
    ];
    panel.replaceChildren(
      ...rows.map(([label, text]) => {
        const row = document.createElement('div');
        const k = document.createElement('small');
        k.textContent = label;
        const v = document.createElement('strong');
        v.textContent = text;
        row.append(k, document.createElement('br'), v);
        return row;
      }),
    );
    stage.say(`locale '${locale}', timeZone '${timeZone}'`);
  };
  paint();
  stage.select('locale', {
    options: LOCALES.map((value) => ({ value, label: value })),
    value: locale,
    onChange: (v) => {
      locale = v;
      paint();
    },
  });
  stage.select('timeZone', {
    options: ZONES.map((value) => ({ value, label: value })),
    value: timeZone,
    onChange: (v) => {
      timeZone = v;
      paint();
    },
  });
  if (stage.preview)
    stage.every(1800, (i) => {
      locale = LOCALES[i % LOCALES.length]!;
      timeZone = ZONES[i % ZONES.length]!;
      paint();
    });

  return stage.dispose;
}
