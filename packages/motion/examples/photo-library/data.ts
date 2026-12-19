// The library's contents: five invented trips and their thirty photos
export type Mood = 'dawn' | 'day' | 'dusk' | 'night' | 'mist';
export type Scene = 'peaks' | 'hills' | 'dunes' | 'sea' | 'lake';

export interface Trip {
  name: string;
  month: string;
  /** Index of the photo shown as the trip's cover. */
  cover: number;
}

export interface Photo {
  n: number;
  trip: number;
  title: string;
  aspect: number;
  seed: number;
  mood: Mood;
  scene: Scene;
}

const ROWS: { name: string; month: string; photos: [string, number, Mood, Scene][] }[] = [
  {
    name: 'Faroe Islands',
    month: 'November 2026',
    photos: [
      ['Gásadalur at first light', 1.5, 'dawn', 'peaks'],
      ['Sheep on the ridge', 0.8, 'mist', 'hills'],
      ['Múlafossur falls', 1.33, 'mist', 'peaks'],
      ['Harbour in Tórshavn', 1.78, 'dusk', 'sea'],
      ['Above the clouds', 1.0, 'day', 'peaks'],
      ['Last ferry home', 1.6, 'dusk', 'sea'],
    ],
  },
  {
    name: 'Dolomites, first snow',
    month: 'October 2026',
    photos: [
      ['Tre Cime at sunrise', 1.5, 'dawn', 'peaks'],
      ['Larch trail', 0.75, 'day', 'hills'],
      ['The hut above the cloud', 1.33, 'mist', 'peaks'],
      ['Lago di Braies', 1.78, 'day', 'lake'],
      ['Night on the pass', 1.25, 'night', 'peaks'],
      ['Descent in snow', 0.8, 'mist', 'hills'],
    ],
  },
  {
    name: 'Midsummer archipelago',
    month: 'June 2026',
    photos: [
      ['Ferry at 3 a.m.', 1.78, 'dawn', 'sea'],
      ['Skerry sauna', 1.33, 'dusk', 'sea'],
      ['Pine point', 0.75, 'day', 'hills'],
      ['Glass water', 1.6, 'day', 'lake'],
      ['Bonfire night', 1.0, 'night', 'sea'],
      ['Sunrise swim', 1.5, 'dawn', 'lake'],
    ],
  },
  {
    name: 'Lofoten in March',
    month: 'March 2026',
    photos: [
      ['Reine from the bridge', 1.78, 'day', 'peaks'],
      ['Aurora over Hamnøy', 1.5, 'night', 'peaks'],
      ['Fishing racks', 0.8, 'mist', 'sea'],
      ['Haukland beach', 1.33, 'dusk', 'sea'],
      ['Skiing at Fløya', 1.25, 'day', 'peaks'],
      ['Quiet fjord', 1.6, 'night', 'lake'],
    ],
  },
  {
    name: 'Atacama road trip',
    month: 'January 2026',
    photos: [
      ['Salt flat mirror', 1.78, 'day', 'lake'],
      ['Valle de la Luna', 1.5, 'dusk', 'dunes'],
      ['Geysers at dawn', 1.0, 'dawn', 'hills'],
      ['Altiplano road', 1.6, 'day', 'dunes'],
      ['Flamingo lagoon', 1.33, 'dawn', 'lake'],
      ['Stars at 4,000 m', 0.8, 'night', 'dunes'],
    ],
  },
];

export const PHOTOS: Photo[] = ROWS.flatMap((trip, t) =>
  trip.photos.map(([title, aspect, mood, scene], k) => ({
    n: t * 6 + k,
    trip: t,
    title,
    aspect,
    seed: (t * 6 + k) * 7919 + 13,
    mood,
    scene,
  })),
);

export const TRIPS: Trip[] = ROWS.map((t, i) => ({ name: t.name, month: t.month, cover: i * 6 }));

export const photosOf = (trip: number): Photo[] => PHOTOS.filter((p) => p.trip === trip);
