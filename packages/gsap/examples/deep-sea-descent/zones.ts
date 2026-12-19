// Deep Sea Descent: the five ocean zones, their palettes, readings and copy
export interface Zone {
  id: string;
  name: string;
  range: string;
  /** Depth (m) the gauge rests at while the zone is on screen. */
  depth: number;
  /** Water temperature (°C) at that depth. */
  temp: number;
  /** Gradient top and bottom as [r, g, b]. */
  top: [number, number, number];
  bot: [number, number, number];
  /** 1 = sunlit, 0 = none: drives the light rays. */
  light: number;
  /** Opacity of the torch's shade: the zone is dark and only the torch lights it. */
  dark: number;
  copy: string;
}

export const ZONES: Zone[] = [
  {
    id: 'sunlight',
    name: 'Sunlight',
    range: '0 to 200 m',
    depth: 30,
    temp: 24,
    top: [88, 208, 230],
    bot: [14, 112, 170],
    light: 1,
    dark: 0,
    copy: 'Enough light for photosynthesis, so nearly all marine plant life, and most of the fish and turtles that feed on it, live in this thin top layer.',
  },
  {
    id: 'twilight',
    name: 'Twilight',
    range: '200 to 1,000 m',
    depth: 600,
    temp: 8,
    top: [16, 88, 142],
    bot: [6, 38, 86],
    light: 0.25,
    dark: 0,
    copy: 'Sunlight fades to a dim blue and is gone by about 1,000 m. Many animals climb toward the surface at night to feed and sink back by day.',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    range: '1,000 to 4,000 m',
    depth: 2500,
    temp: 3,
    top: [6, 28, 62],
    bot: [3, 13, 36],
    light: 0,
    dark: 1,
    copy: 'No sunlight at all, and the water sits just above freezing. Most animals here make their own light to find food, mates or a way to hide.',
  },
  {
    id: 'abyss',
    name: 'Abyss',
    range: '4,000 to 6,000 m',
    depth: 5000,
    temp: 1.5,
    top: [4, 16, 34],
    bot: [2, 8, 22],
    light: 0,
    dark: 1,
    copy: 'Pressure is 400 to 600 times that at the surface. Food arrives as marine snow, dead plankton and scraps sinking from above, and the seafloor animals live on it.',
  },
  {
    id: 'hadal',
    name: 'Hadal',
    range: '6,000 to 10,900 m',
    depth: 10900,
    temp: 2.5,
    top: [5, 8, 20],
    bot: [8, 4, 16],
    light: 0,
    dark: 1,
    copy: 'The ocean trenches. Pressure tops 1,000 atmospheres at the deepest point, yet amphipods swarm on the floor and snailfish reach about 8,000 m.',
  },
];

/** Seconds each zone-to-zone segment takes on the master timeline. */
export const SEG = 4;

/** Pressure in atmospheres at a depth in metres (about 1 atm per 10 m, plus the air above). */
export const atm = (d: number): number => Math.round(1 + d / 10);

export const rgb = (c: readonly number[]): string => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
