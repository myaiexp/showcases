// Deep Sea Descent: which creatures live in which zone, where they rest and where they swim in from
import { amphipod, angler, cucumber, gulper, snailfish, tripod } from './art-deep.ts';
import { jelly, school, squid, turtle } from './art-shallow.ts';

export interface Critter {
  zone: number;
  art: () => string;
  /** Resting centre as a fraction of the scene. */
  x: number;
  y: number;
  /** Width in px at scale 1 (the card). */
  w: number;
  from: 'left' | 'right' | 'below';
  /** Bioluminescent: sits above the torch's shade so its glow shows in the dark. */
  glow?: boolean;
}

export const CAST: Critter[] = [
  { zone: 0, art: school, x: 0.64, y: 0.5, w: 190, from: 'left' },
  { zone: 0, art: turtle, x: 0.26, y: 0.6, w: 135, from: 'right' },
  { zone: 1, art: jelly, x: 0.3, y: 0.5, w: 84, from: 'below', glow: true },
  { zone: 1, art: squid, x: 0.68, y: 0.58, w: 170, from: 'right' },
  { zone: 1, art: jelly, x: 0.88, y: 0.42, w: 48, from: 'below', glow: true },
  { zone: 2, art: gulper, x: 0.3, y: 0.52, w: 230, from: 'left', glow: true },
  { zone: 2, art: angler, x: 0.68, y: 0.6, w: 165, from: 'below', glow: true },
  { zone: 3, art: tripod, x: 0.3, y: 0.64, w: 112, from: 'below' },
  { zone: 3, art: cucumber, x: 0.7, y: 0.79, w: 150, from: 'below' },
  { zone: 4, art: snailfish, x: 0.62, y: 0.47, w: 180, from: 'right' },
  { zone: 4, art: amphipod, x: 0.3, y: 0.7, w: 125, from: 'below' },
];

/** Zones with a seafloor, and its colours. */
export const FLOORS: { zone: number; fill: string; rim: string }[] = [
  { zone: 3, fill: '#101a24', rim: 'rgba(140,180,210,0.35)' },
  { zone: 4, fill: '#0b0d16', rim: 'rgba(170,150,200,0.3)' },
];
