// The three species: numeric "looks" that the morph animates between
export interface Look {
  hue: number; // body colour
  hue2: number; // tail colour
  width: number; // half-width of the body at its thickest, px at scale 1
  taper: number; // how quickly it thins toward the tail
  len: number; // how many of the 40 links are body (the rest collapse to nothing)
  wave: number; // sideways swim undulation, px
  dur: number; // ms each link takes to ease toward the one ahead
  grow: number; // how much slower each further link gets
  halo: number; // glow strength
}

export interface Species {
  name: string;
  note: string;
  look: Look;
}

export const POINTS = 40;

export const SPECIES: Species[] = [
  {
    name: 'Lantern eel',
    note: 'long and supple',
    look: { hue: 184, hue2: 214, width: 9, taper: 1.5, len: 37, wave: 6, dur: 46, grow: 0.035, halo: 0.55 },
  },
  {
    name: 'Ribbon ray',
    note: 'loose, whips and coils',
    look: { hue: 312, hue2: 262, width: 16, taper: 0.55, len: 40, wave: 11, dur: 74, grow: 0.06, halo: 0.7 },
  },
  {
    name: 'Ember needle',
    note: 'short and stiff',
    look: { hue: 36, hue2: 8, width: 6, taper: 1.5, len: 26, wave: 2.5, dur: 24, grow: 0.012, halo: 0.45 },
  },
];

export const cloneLook = (l: Look): Look => ({ ...l });
