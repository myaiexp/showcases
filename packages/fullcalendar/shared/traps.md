# fullcalendar traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to. All checked against `fullcalendar` 7.1.5.

- **v7 is not v6.** Plugins are subpaths of the one `fullcalendar` package
  (`fullcalendar/daygrid`, `/timegrid`, `/list`, `/multimonth`, `/interaction`); the
  `@fullcalendar/daygrid`-style packages are v6 and do not work. Options were renamed
  too: read `upgrading-from-v6-js-md.md` before trusting a name you remember.
- **A theme is three parts**: the plugin (`fullcalendar/themes/<name>`) in `plugins`,
  its `theme.css`, and a palette. Without the theme plugin the calendar renders with
  the skeleton only (no colours, no spacing). Each example imports its theme's
  `theme.css` itself (class-scoped, safe page-wide); `shared/setup.ts` loads
  `skeleton.css` and each theme's default palette.
- **Palettes are page-wide.** A palette stylesheet declares `--fc-<theme>-*` on `:root`
  and its dark values on `[data-color-scheme=dark]`, so importing `monarch/palettes/red.css`
  repaints every Monarch calendar on the page. Import it with `?inline` and pass the
  string to `stage.palette(css)`, which rewrites the selectors to match this stage only
  (the docs' "fork the palette" technique).
- **Popovers and drag mirrors are appended to `<body>`** (`getAppendableRoot`), outside the
  stage. They read the theme's default palette, so in a `stage.palette()` example a
  "+more" popover or a dragged event shows the default colours. They do carry
  `data-color-scheme`, so dark mode reaches them.
- **`colorScheme: 'dark'` is an option, not CSS.** It sets `data-color-scheme` on the
  calendar element, its popovers and its mirrors. `stage.options` sets it. `'light'`
  does not override a dark ancestor; the stage has none, so a light example just sets
  `colorScheme: 'light'` after the spread.
- **Content injection takes `{ html }`, `{ domNodes }`, a string, or a function returning
  one.** Build elements and return `{ domNodes: [el] }`; the offline test refuses `html:`
  built from anything but a literal.
- **`height: '100%'` fills the parent**, which is how `stage.options` sizes the calendar to
  the stage. A card draws the calendar at about 520×400 and scales it by 0.5, so write
  options for the full-size calendar; cards take no pointer input, so they show
  interaction by calling the API on a timer (`stage.every`).
- **`buttonText` is gone in v7** (it type-checks as an error). A custom view's toolbar label
  goes in the `buttons` map under the view's name: `buttons: { myView: { text: '4 days' } }`.
  `customButtons` became `buttons` too.
- **Cards log a `ResizeObserver loop completed with undelivered notifications` error event**
  on first layout at card size (seen with every view, with or without card scaling). It is
  FullCalendar re-measuring itself; the full view does not log it. `/dev/cards.html` counts
  it in each card's `errors`, so read past it.
- **Example CSS is not loaded by the gallery**: `main.ts` imports `./style.css` itself.
- **A calendar in a grid or flex item that sizes to its content resizes forever.** Two calendars
  in `grid-template-columns: 1fr 1fr` logged over a thousand ResizeObserver errors in seconds:
  the calendar measures its width, the track grows to fit, and it measures again. Give the
  tracks `minmax(0, 1fr)` (and a flex item `min-width: 0`), as `color-scheme/style.css` does.
- **A numeric `slotDuration` (milliseconds) never finishes rendering** and ran the browser
  past 1.2 GB, though the Duration docs accept a number. Use `'00:20'` or `{ minutes: 20 }`.
- **`getOption('slotDuration')` returns the value as set** (`'00:20'`, `{ minutes: 20 }`), not
  the normalized Duration object the docs describe.
- **`formatRange` reads only `isEndExclusive`.** The docs name `isExclusive` and `separator`;
  the standalone function's types allow only `isEndExclusive`, `Calendar::formatRange`
  accepts anything but its runtime reads only that one, and no code reads `separator`.
- **Single-month render hooks get no `date`**, though the docs list it: `SingleMonthInfo`
  has `multiMonthColumns`, `isFirst`, `isLast` (and `isSticky` at runtime).
- **`titleFormat` as a function** receives `{ start, end, date, timeZone, localeCodes }`
  with `year`/`month`/`day`… parts, and `month` is 0-based. Undocumented.
- **`navLinkClass`, `dayRowClass`, `dayHeaderRowClass` and `listDaysClass` take a string
  only**, not a function.
- **`const calendar = stage.own(new Calendar(…))` whose own handlers read `calendar` can hit
  TS7022** (implicitly `any` through a circular reference). Annotate `const calendar: Calendar`.
- **`tableHeaderSticky` needs a scroll container**: the stage scene clips (`overflow: hidden`),
  so `sticky-table-header` sets `overflow: auto` on it in its own style.css.
- **`dayMinWidth`, `footerScrollbarSticky`, `virtualization` and `eventPrintLayout` are
  Premium** (`/scrollgrid`, print), so the gallery leaves them out.
- **A JSON feed on a `blob:` URL needs a fragment.** FullCalendar appends `?start=…&end=…`, and
  `fetch('blob:…?start=…')` fails. `url: blobUrl + '#feed'` puts the query in the fragment, so
  the blob loads (`source-json-feed`). A POST cannot fetch a blob at all.
- **`@fullcalendar/icalendar`'s default export does not type-check as `PluginInput`** (it is
  typed against `@fullcalendar/core`); the examples cast it. It works at runtime with a blob
  `.ics` URL and `format: 'ics'`.
- **`eventDataTransform` may return `false`** to drop a record (docs), but the type says
  `EventInput` only; `defaultAllDay` is typed `boolean | undefined`, so the docs' `null`
  needs leaving it unset.
- **v7 Durations have only `years`, `months`, `days`, `milliseconds`**: `info.delta.hours`
  in `eventDrop`/`eventResize` is a type error. Hook `info.options` is typed as just
  `{ eventOverlap }`.
- **Every DOM class is hashed** (`fc-monarch-AVD`), so code finds FullCalendar's own elements
  by role, text or a class you gave it through a `*Class` prop, never by a class name.
- **Example CSS cannot reach popovers or drag mirrors**: they are in `<body>`, outside the
  `[data-example]` scope. Give them a class through `popoverClass` and style them from code
  (`popover-render-hooks`), or accept the theme's look.
- **API moves skip the rules**: `moveDates`/`setDates` ignore `eventOverlap`, `eventConstraint`
  and `eventAllow`, which apply only to the user's drags, so cards for those show the rule
  (shading, captions) rather than a refused move.
