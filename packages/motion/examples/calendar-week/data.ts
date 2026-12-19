// An invented week: calendars with their colours and the events on them
export type CalId = 'work' | 'home' | 'fitness' | 'social';

export const CALS: Record<CalId, { name: string; color: string }> = {
  work: { name: 'Work', color: '#3b6ea5' },
  home: { name: 'Home', color: '#c4693f' },
  fitness: { name: 'Fitness', color: '#3f8f6b' },
  social: { name: 'Friends', color: '#8a5cb5' },
};
export const CAL_IDS = Object.keys(CALS) as CalId[];

export interface Ev {
  id: number;
  title: string;
  cal: CalId;
  /** 0 = Monday. */
  day: number;
  /** Minutes after midnight. */
  start: number;
  dur: number;
  /** Made by press-and-hold, so it counts towards the cap. */
  made?: boolean;
}

/** The day the now-line walks across (Thursday) and where it starts (10:42). */
export const TODAY = 3;
export const NOW_START = 10 * 60 + 42;

const at = (h: number, m = 0): number => h * 60 + m;

export function baseEvents(): Ev[] {
  const e = (day: number, start: number, dur: number, cal: CalId, title: string): Omit<Ev, 'id'> => ({ day, start, dur, cal, title });
  const list = [
    e(0, at(9, 30), 30, 'work', 'Standup'),
    e(0, at(10), 90, 'work', 'Quarter planning'),
    e(0, at(12, 30), 60, 'social', 'Lunch with Ines'),
    e(0, at(17, 30), 60, 'fitness', 'Gym: legs'),
    e(1, at(9, 30), 30, 'work', 'Standup'),
    e(1, at(11), 90, 'work', 'Design review'),
    e(1, at(15), 45, 'home', 'Dentist'),
    e(1, at(19), 60, 'home', 'Piano practice'),
    e(2, at(9, 30), 30, 'work', 'Standup'),
    e(2, at(10), 60, 'work', 'Interview loop'),
    e(2, at(10, 30), 60, 'work', 'Sync with Noor'),
    e(2, at(13), 60, 'social', 'Lunch: ramen'),
    e(2, at(18), 60, 'fitness', 'Yoga'),
    e(3, at(9, 30), 30, 'work', 'Standup'),
    e(3, at(11), 60, 'work', 'Roadmap'),
    e(3, at(12), 90, 'social', 'Team lunch'),
    e(3, at(12, 30), 30, 'work', 'Call with Dana'),
    e(3, at(17, 30), 60, 'fitness', 'Gym: pull'),
    e(4, at(9, 30), 30, 'work', 'Standup'),
    e(4, at(14), 60, 'work', 'Demo day'),
    e(4, at(19), 120, 'social', "Tomas's birthday"),
    e(5, at(8, 30), 60, 'fitness', 'Long run'),
    e(5, at(10, 30), 90, 'home', 'Market'),
    e(6, at(11), 90, 'social', 'Brunch'),
    e(6, at(16), 60, 'home', 'Meal prep'),
  ];
  return list.map((x, id) => ({ id, ...x }));
}

/** Titles for events made by press-and-hold, in turn. */
export const NEW_TITLES = ['New event', 'Coffee', 'Focus time', 'Call', 'Errand', 'Reading'] as const;
