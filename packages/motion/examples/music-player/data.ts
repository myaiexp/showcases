// The library's contents: eight invented albums, their thirty-two tracks and the lookups
export interface Album {
  id: string;
  title: string;
  artist: string;
  year: number;
  /** Drives the generated cover. */
  seed: number;
}

export interface Track {
  id: string;
  album: string;
  title: string;
  artist: string;
  seconds: number;
}

const ROWS: [title: string, artist: string, year: number, seed: number, tracks: [string, number][]][] = [
  ['Salt Meridian', 'Ottavia Ren', 2024, 12, [['Low Tide Signal', 213], ['Chalk Lines', 187], ['Harbour Static', 242], ['Slow Ferries', 268]]],
  ['Paper Lanterns', 'The Quiet Orchard', 2023, 25, [['Moth Hours', 196], ['Lantern Row', 231], ['Bread and Rain', 174], ['Kite Season', 205]]],
  ['Neon Pastoral', 'Kestrel Moon', 2025, 38, [['Gravel Radio', 222], ['Violet Fields', 251], ['Night Tractor', 189], ['Satellite Hay', 276]]],
  ['Glasswork', 'Mira Dahl', 2022, 51, [['Prism Walk', 208], ['Window Seat', 183], ['Brittle Light', 237], ['Afterimage', 259]]],
  ['Tin Season', 'Hollow Parade', 2024, 64, [['Copper Wake', 201], ['Fourth Floor', 178], ['Tin Season', 244], ['Rust Choir', 215]]],
  ['Cartography of Sleep', 'Isla Verhoeven', 2026, 77, [['Quiet Atlas', 262], ['Compass Rose', 193], ['Sleepwalk Delta', 228], ['Dawn Meridian', 247]]],
  ['Velvet Orbit', 'Juno and the Static', 2023, 90, [['Orbit Lounge', 199], ['Mercury Dance', 176], ['Soft Comets', 234], ['Zero Gravity Waltz', 271]]],
  ['Field Notes', 'Dario Falk', 2025, 103, [['Pine Margin', 186], ['Creek Ledger', 212], ['Birdsong, Unfinished', 165], ['Last Ferry Home', 253]]],
];

export const ALBUMS: Album[] = ROWS.map(([title, artist, year, seed], i) => ({ id: `a${i + 1}`, title, artist, year, seed }));

export const TRACKS: Track[] = ROWS.flatMap(([, artist, , , tracks], i) =>
  tracks.map(([title, seconds], n) => ({ id: `a${i + 1}t${n + 1}`, album: `a${i + 1}`, title, artist, seconds })),
);

export const TRACK_IDS: string[] = TRACKS.map((t) => t.id);

const trackMap = new Map(TRACKS.map((t) => [t.id, t]));
const albumMap = new Map(ALBUMS.map((a) => [a.id, a]));

export const trackById = (id: string): Track => trackMap.get(id)!;
export const albumById = (id: string): Album => albumMap.get(id)!;
export const albumTracks = (albumId: string): Track[] => TRACKS.filter((t) => t.album === albumId);
export const albumOf = (trackId: string): Album => albumById(trackById(trackId).album);
