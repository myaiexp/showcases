// Page-wide FullCalendar CSS: the skeleton and each stock theme's default palette
//
// Each palette stylesheet declares its theme's colours as custom properties on `:root`
// (`--fc-monarch-*`, `--fc-forma-*` …) and their dark values on `[data-color-scheme=dark]`.
// The names are namespaced per theme, so loading all five defaults restyles nothing outside a
// calendar. Popovers and drag mirrors are appended to <body>, so a palette must reach <body>:
// that is why the defaults live here, page-wide. Other palettes of the same theme would
// overwrite these, so examples load them through `stage.palette()`, which scopes them.
// Theme stylesheets (`themes/<name>/theme.css`) are class-scoped: examples import their own.
import 'fullcalendar/skeleton.css';
import 'fullcalendar/themes/monarch/palettes/purple.css';
import 'fullcalendar/themes/forma/palettes/blue.css';
import 'fullcalendar/themes/breezy/palettes/indigo.css';
import 'fullcalendar/themes/pulse/palettes/red.css';
import 'fullcalendar/themes/classic/palette.css';
