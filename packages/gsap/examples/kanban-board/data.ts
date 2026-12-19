// Kanban Board: the invented team, the tags and the pool of tasks
export type ColId = 'todo' | 'doing' | 'done';
export type TagId = 'design' | 'bug' | 'copy' | 'infra' | 'growth';

export const MAX_CARDS = 24;

export const COLS: { id: ColId; title: string; hue: number }[] = [
  { id: 'todo', title: 'To do', hue: 215 },
  { id: 'doing', title: 'Doing', hue: 38 },
  { id: 'done', title: 'Done', hue: 150 },
];

export const TAGS: { id: TagId; label: string; hue: number }[] = [
  { id: 'design', label: 'design', hue: 285 },
  { id: 'bug', label: 'bug', hue: 4 },
  { id: 'copy', label: 'copy', hue: 42 },
  { id: 'infra', label: 'infra', hue: 178 },
  { id: 'growth', label: 'growth', hue: 128 },
];

export const PEOPLE = {
  mo: { name: 'Maya Okafor', initials: 'MO', hue: 330 },
  jv: { name: 'Jonas Virtanen', initials: 'JV', hue: 205 },
  pn: { name: 'Priya Nair', initials: 'PN', hue: 30 },
  tl: { name: 'Tomas Lindqvist', initials: 'TL', hue: 160 },
  id: { name: 'Ines Duarte', initials: 'ID', hue: 262 },
} as const;
export type PersonId = keyof typeof PEOPLE;

export interface Task {
  title: string;
  tag: TagId;
  who: PersonId;
  due: string;
  /** Where it starts on the board; tasks without one wait in the pool for the + buttons. */
  start?: ColId;
}

export const TASKS: Task[] = [
  { title: 'Redesign pricing page hero', tag: 'design', who: 'mo', due: 'Jan 14', start: 'todo' },
  { title: 'Fix checkout double-charge on retry', tag: 'bug', who: 'jv', due: 'Jan 12', start: 'todo' },
  { title: 'Write launch announcement email', tag: 'copy', who: 'pn', due: 'Jan 15', start: 'todo' },
  { title: 'Snapshot the staging database nightly', tag: 'infra', who: 'tl', due: 'Jan 16', start: 'todo' },
  { title: 'Plan referral programme rewards', tag: 'growth', who: 'id', due: 'Jan 20', start: 'todo' },
  { title: 'Onboarding checklist illustrations', tag: 'design', who: 'mo', due: 'Jan 13', start: 'doing' },
  { title: 'Safari video autoplay glitch', tag: 'bug', who: 'tl', due: 'Jan 11', start: 'doing' },
  { title: 'Rewrite empty-state microcopy', tag: 'copy', who: 'pn', due: 'Jan 12', start: 'doing' },
  { title: 'Move image CDN to the new region', tag: 'infra', who: 'jv', due: 'Jan 13', start: 'doing' },
  { title: 'Dark mode icon audit', tag: 'design', who: 'id', due: 'Jan 8', start: 'done' },
  { title: 'Timezone bug in invoice export', tag: 'bug', who: 'jv', due: 'Jan 9', start: 'done' },
  { title: 'Draft the press kit one-pager', tag: 'copy', who: 'pn', due: 'Jan 10', start: 'done' },
  { title: 'App store screenshot set', tag: 'design', who: 'mo', due: 'Jan 17' },
  { title: 'Patch login rate-limit bypass', tag: 'bug', who: 'tl', due: 'Jan 15' },
  { title: 'Translate the help centre to Finnish', tag: 'copy', who: 'jv', due: 'Jan 19' },
  { title: 'Wire uptime alerts to the on-call rota', tag: 'infra', who: 'tl', due: 'Jan 14' },
  { title: 'Set up the landing page A/B test', tag: 'growth', who: 'id', due: 'Jan 16' },
  { title: 'Animate the empty cart illustration', tag: 'design', who: 'mo', due: 'Jan 18' },
  { title: 'Broken deep links on Android', tag: 'bug', who: 'jv', due: 'Jan 13' },
  { title: 'Proofread the updated terms', tag: 'copy', who: 'pn', due: 'Jan 17' },
  { title: 'Rotate the API signing keys', tag: 'infra', who: 'tl', due: 'Jan 20' },
  { title: 'Newsletter signup incentive', tag: 'growth', who: 'id', due: 'Jan 21' },
  { title: 'Retry queue dashboard tiles', tag: 'infra', who: 'jv', due: 'Jan 19' },
  { title: 'Customer interview synthesis', tag: 'growth', who: 'mo', due: 'Jan 18' },
];
