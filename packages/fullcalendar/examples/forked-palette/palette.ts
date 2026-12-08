// The forked palette: every --fc-pulse-* variable, with aurora colours, for dark and light
//
// The variable names are the ones the stock Pulse palettes declare
// (node_modules/fullcalendar/themes/pulse/palettes/*.css). In a project this would be its own
// .css file imported in place of a stock palette; here it is a string for stage.palette().
export const aurora = `
:root {
  --fc-pulse-primary: #10b981;
  --fc-pulse-primary-over: #34d399;
  --fc-pulse-primary-down: #6ee7b7;
  --fc-pulse-primary-foreground: #04130d;
  --fc-pulse-secondary: var(--fc-pulse-background);
  --fc-pulse-secondary-over: var(--fc-pulse-faint);
  --fc-pulse-secondary-down: var(--fc-pulse-muted);
  --fc-pulse-secondary-foreground: var(--fc-pulse-foreground);
  --fc-pulse-secondary-icon: var(--fc-pulse-faint-foreground);
  --fc-pulse-secondary-icon-over: var(--fc-pulse-muted-foreground);
  --fc-pulse-tertiary: #22d3ee;
  --fc-pulse-tertiary-over: #06b6d4;
  --fc-pulse-tertiary-down: #0891b2;
  --fc-pulse-tertiary-foreground: #031417;
  --fc-pulse-event: #0f766e;
  --fc-pulse-event-contrast: #ecfeff;
  --fc-pulse-background-event: #a78bfa;
  --fc-pulse-highlight: #34d39926;
  --fc-pulse-now: #f472b6;
  --fc-pulse-unselected: var(--fc-pulse-muted);
  --fc-pulse-unselected-foreground: var(--fc-pulse-foreground);
  --fc-pulse-selected: var(--fc-pulse-background);
  --fc-pulse-selected-foreground: var(--fc-pulse-foreground);
  --fc-pulse-background: #f0fdfa;
  --fc-pulse-faint: #00000008;
  --fc-pulse-muted: #00000012;
  --fc-pulse-strong: #0000001f;
  --fc-pulse-stronger: #00000029;
  --fc-pulse-strongest: #00000033;
  --fc-pulse-foreground: #0f2e2a;
  --fc-pulse-faint-foreground: #7aa39b;
  --fc-pulse-muted-foreground: #3f6b63;
  --fc-pulse-border: #cdeee6;
  --fc-pulse-strong-border: #a7dccf;
}
@media not print {
  [data-color-scheme=dark] {
    --fc-pulse-secondary: var(--fc-pulse-muted);
    --fc-pulse-secondary-over: var(--fc-pulse-strong);
    --fc-pulse-secondary-down: var(--fc-pulse-stronger);
    --fc-pulse-secondary-icon: var(--fc-pulse-muted-foreground);
    --fc-pulse-secondary-icon-over: var(--fc-pulse-foreground);
    --fc-pulse-background-event: #7c3aed;
    --fc-pulse-selected: var(--fc-pulse-strong);
    --fc-pulse-background: #04121a;
    --fc-pulse-faint: #5eead40a;
    --fc-pulse-muted: #5eead414;
    --fc-pulse-strong: #5eead424;
    --fc-pulse-stronger: #5eead433;
    --fc-pulse-strongest: #5eead440;
    --fc-pulse-foreground: #d1fae5;
    --fc-pulse-faint-foreground: #5f8f86;
    --fc-pulse-muted-foreground: #99c9bd;
    --fc-pulse-border: #0d2a30;
    --fc-pulse-strong-border: #164e54;
  }
}
`;
