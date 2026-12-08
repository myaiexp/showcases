// Five Themes, Every Palette: one calendar in each theme and palette
import { Calendar, type PluginInput } from 'fullcalendar';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import monarchTheme from 'fullcalendar/themes/monarch';
import formaTheme from 'fullcalendar/themes/forma';
import breezyTheme from 'fullcalendar/themes/breezy';
import pulseTheme from 'fullcalendar/themes/pulse';
import classicTheme from 'fullcalendar/themes/classic';
import 'fullcalendar/themes/monarch/theme.css';
import 'fullcalendar/themes/forma/theme.css';
import 'fullcalendar/themes/breezy/theme.css';
import 'fullcalendar/themes/pulse/theme.css';
import 'fullcalendar/themes/classic/theme.css';
// Palettes as strings: stage.palette() applies one to this calendar only (see traps.md).
import monarchBlue from 'fullcalendar/themes/monarch/palettes/blue.css?inline';
import monarchGreen from 'fullcalendar/themes/monarch/palettes/green.css?inline';
import monarchPurple from 'fullcalendar/themes/monarch/palettes/purple.css?inline';
import monarchRed from 'fullcalendar/themes/monarch/palettes/red.css?inline';
import monarchYellow from 'fullcalendar/themes/monarch/palettes/yellow.css?inline';
import formaBlue from 'fullcalendar/themes/forma/palettes/blue.css?inline';
import formaGreen from 'fullcalendar/themes/forma/palettes/green.css?inline';
import formaPurple from 'fullcalendar/themes/forma/palettes/purple.css?inline';
import formaRed from 'fullcalendar/themes/forma/palettes/red.css?inline';
import breezyAmber from 'fullcalendar/themes/breezy/palettes/amber.css?inline';
import breezyEmerald from 'fullcalendar/themes/breezy/palettes/emerald.css?inline';
import breezyIndigo from 'fullcalendar/themes/breezy/palettes/indigo.css?inline';
import breezyRose from 'fullcalendar/themes/breezy/palettes/rose.css?inline';
import pulseBlue from 'fullcalendar/themes/pulse/palettes/blue.css?inline';
import pulseGreen from 'fullcalendar/themes/pulse/palettes/green.css?inline';
import pulsePurple from 'fullcalendar/themes/pulse/palettes/purple.css?inline';
import pulseRed from 'fullcalendar/themes/pulse/palettes/red.css?inline';
import classicPalette from 'fullcalendar/themes/classic/palette.css?inline';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

interface Theme {
  plugin: PluginInput;
  palettes: Record<string, string>;
}

const THEMES: Record<string, Theme> = {
  Monarch: {
    plugin: monarchTheme,
    palettes: { purple: monarchPurple, blue: monarchBlue, green: monarchGreen, red: monarchRed, yellow: monarchYellow },
  },
  Forma: { plugin: formaTheme, palettes: { blue: formaBlue, green: formaGreen, purple: formaPurple, red: formaRed } },
  Breezy: {
    plugin: breezyTheme,
    palettes: { indigo: breezyIndigo, amber: breezyAmber, emerald: breezyEmerald, rose: breezyRose },
  },
  Pulse: { plugin: pulseTheme, palettes: { red: pulseRed, blue: pulseBlue, green: pulseGreen, purple: pulsePurple } },
  Classic: { plugin: classicTheme, palettes: { default: classicPalette } },
};

const mon = weekday(1);
const EVENTS = [
  { title: 'Planning', start: at(mon, '09:00'), end: at(mon, '10:30') },
  { title: 'Lunch talk', start: at(mon + 1, '12:00'), end: at(mon + 1, '13:00') },
  { title: 'Workshop', start: at(mon + 2, '10:00'), end: at(mon + 2, '12:30') },
  { title: 'Review', start: at(mon + 3, '14:00'), end: at(mon + 3, '15:00') },
  { title: 'Retro', start: at(mon + 4, '11:00'), end: at(mon + 4, '12:00') },
  { title: 'Hackathon', start: day(mon + 2), end: day(mon + 4) },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let state = { theme: 'Monarch', palette: 'purple', dark: true };
  let calendar: Calendar | null = null;

  // A theme plugin is fixed at construction, so switching theme builds a new calendar.
  function build(): void {
    const theme = THEMES[state.theme]!;
    stage.palette(theme.palettes[state.palette]!);
    if (calendar) stage.drop(calendar);
    calendar = stage.own(
      new Calendar(stage.root, {
        ...stage.options,
        colorScheme: state.dark ? 'dark' : 'light',
        plugins: [theme.plugin, dayGridPlugin, timeGridPlugin],
        initialView: 'timeGridWeek',
        headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek' },
        slotMinTime: '08:00',
        slotMaxTime: '17:00',
        expandRows: true,
        nowIndicator: true,
        events: EVENTS,
      }),
    );
    calendar.render();
    stage.say(`${state.theme} · ${state.palette}`);
  }
  build();

  // Every theme with each of its palettes, as one list.
  const combos = Object.entries(THEMES).flatMap(([theme, t]) =>
    Object.keys(t.palettes).map((palette) => ({ label: `${theme} · ${palette}`, value: [theme, palette] as const })),
  );
  stage.select('Theme', {
    options: combos,
    value: combos[0]!.value,
    onChange: ([theme, palette]) => {
      state = { ...state, theme, palette };
      build();
    },
  });
  stage.toggle('Dark', {
    checked: true,
    onChange: (dark) => {
      state = { ...state, dark };
      build();
    },
  });

  // The card walks through the themes, each in a palette other than its default.
  if (stage.preview) {
    const tour: [string, string][] = [
      ['Monarch', 'blue'],
      ['Forma', 'green'],
      ['Breezy', 'rose'],
      ['Pulse', 'purple'],
      ['Classic', 'default'],
      ['Monarch', 'yellow'],
    ];
    stage.every(2400, (i) => {
      const [theme, palette] = tour[(i + 1) % tour.length]!;
      state = { ...state, theme, palette };
      build();
    });
  }

  return stage.dispose;
}
