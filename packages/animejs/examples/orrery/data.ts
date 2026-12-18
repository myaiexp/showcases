// Orrery data: the planets and moons, the gear trains and the clock constants
export const YEAR_MS = 12000; // one Earth year at normal speed
export const YEARS = 30; // the drive spans thirty Earth years, then wraps
export const DRIVE_MS = YEAR_MS * YEARS;
export const EPOCH = 1851; // the dial reads Anno 1851 at the start of the drive
export const REACH = 500; // world units from the sun to the engraved outer ring

export interface Moon {
  name: string;
  a: number; // orbit radius in world units
  r: number;
  period: number; // Earth years, at the true ratio to the planet's own year
}

export interface Planet {
  id: string;
  name: string;
  a: number; // semi-major axis in world units
  e: number; // eccentricity, exaggerated so the ellipses read
  rot: number; // where the perihelion points, degrees
  r: number;
  period: number; // Earth years, the true ratio
  span: string; // the same period as a person would say it
  phase: number; // where the planet starts along its path, 0 to 1
  tone: [string, string, string]; // enamel: highlight, body, shadow
  lore: string;
  ring?: boolean;
  moon?: Moon;
}

export const PLANETS: Planet[] = [
  {
    id: 'mercury', name: 'Mercury', a: 70, e: 0.17, rot: 20, r: 6, period: 0.241, span: '88 days',
    phase: 0.1, tone: ['#e6d6bd', '#a38a6c', '#4f3f2e'],
    lore: 'The swiftest wheel in the case. Clockmakers set it first, and it forgives nothing.',
  },
  {
    id: 'venus', name: 'Venus', a: 122, e: 0.05, rot: 105, r: 10, period: 0.615, span: '225 days',
    phase: 0.45, tone: ['#fff0c4', '#e0bb64', '#7b5a1e'],
    lore: 'Beaten from a single sheet of gold. On still evenings it hums a half-tone flat.',
  },
  {
    id: 'earth', name: 'Earth', a: 186, e: 0.07, rot: 200, r: 11, period: 1, span: '365 days',
    phase: 0.7, tone: ['#bfe7e0', '#3f8f86', '#16403f'],
    lore: 'The reference wheel. Every other period here is counted in its turns, and the dial follows it.',
    moon: { name: 'Luna', a: 24, r: 4, period: 0.0748 },
  },
  {
    id: 'mars', name: 'Mars', a: 250, e: 0.14, rot: 305, r: 8, period: 1.881, span: '687 days',
    phase: 0.25, tone: ['#f3b79a', '#bb5836', '#4d1d12'],
    lore: 'Its enamel was fired nine times. The last firing cracked it, in just the right place.',
  },
  {
    id: 'jupiter', name: 'Jupiter', a: 348, e: 0.08, rot: 60, r: 22, period: 11.86, span: '11.9 years',
    phase: 0.6, tone: ['#f6dcae', '#c28a4a', '#55321a'],
    lore: 'A great lacquered drum with one bad bearing, which the maker kept as his signature.',
    moon: { name: 'Callisto', a: 38, r: 5, period: 0.0457 },
  },
  {
    id: 'saturn', name: 'Saturn', a: 440, e: 0.09, rot: 150, r: 16, period: 29.46, span: '29.5 years',
    phase: 0.85, tone: ['#f7ecc6', '#d1b46a', '#675228'], ring: true,
    lore: 'The ring was soldered on a century late, by an apprentice whose name has worn off the plate.',
    moon: { name: 'Titan', a: 34, r: 5, period: 0.0437 },
  },
];

export interface GearSpec {
  teeth: number;
  angle: number; // direction from the previous gear to this one, degrees
}
export interface Train {
  anchor: [number, number]; // first gear's centre as a fraction of the stage
  turns: number; // turns the first gear makes over the whole drive (negative reverses)
  gears: GearSpec[];
}

// Each train starts in a corner: a big drive gear, then smaller and larger gears meshing onward.
export const TRAINS: Train[] = [
  { anchor: [0.04, 0.96], turns: 20, gears: [{ teeth: 44, angle: 0 }, { teeth: 18, angle: -38 }, { teeth: 28, angle: -8 }, { teeth: 14, angle: -62 }] },
  { anchor: [0.97, 0.05], turns: -12, gears: [{ teeth: 34, angle: 0 }, { teeth: 16, angle: 142 }, { teeth: 24, angle: 168 }] },
];

export const SPEEDS = [
  { key: '1', label: 'Reverse', rate: -1 },
  { key: '2', label: 'Slow', rate: 0.25 },
  { key: '3', label: 'Normal', rate: 1 },
  { key: '4', label: 'Fast', rate: 5 },
] as const;

export const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
