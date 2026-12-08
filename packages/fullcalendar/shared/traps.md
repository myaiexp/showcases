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
