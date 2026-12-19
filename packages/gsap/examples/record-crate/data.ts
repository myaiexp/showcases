// Record Crate: the invented catalogue (artists, titles, tracklists) and its genres
export const GENRES = ['Jazz', 'Soul', 'Electronic', 'Rock', 'Folk', 'Ambient'] as const;
export type Genre = (typeof GENRES)[number];

export interface RecordInfo {
  id: string;
  artist: string;
  title: string;
  year: number;
  genre: Genre;
  seed: number;
  tracks: string[];
}

const r = (
  id: string,
  artist: string,
  title: string,
  year: number,
  genre: Genre,
  seed: number,
  tracks: string[],
): RecordInfo => ({ id, artist, title, year, genre, seed, tracks });

export const RECORDS: RecordInfo[] = [
  r('quiet-hours', 'Marlo Quint Trio', 'Quiet Hours', 1962, 'Jazz', 11, ['Late Tram to Ostrava', 'Brushwork', 'Blue Hour Waltz', 'The Tenant Upstairs', 'Slow Coffee', 'Half Past Mercy']),
  r('copper-mile', 'Ines Valadier Quartet', 'Copper Mile', 1967, 'Jazz', 23, ['Copper Mile', 'Rue des Ardoises', 'Seven Windows', 'Smoke, Then Rain', 'Ballad for a Landlord', 'Open Door Policy', 'Last Set']),
  r('tall-ships', 'The Harbor Sextet', 'Tall Ships at Noon', 1971, 'Jazz', 37, ['Mainsail', 'Tide Table', 'Salt on the Reeds', 'Lantern Song', 'Rope and Reverie']),
  r('sunday-fever', 'Dolores Vance', 'Sunday Fever', 1973, 'Soul', 41, ['Sunday Fever', 'Pour Me a Little Light', 'Cheap Rent, Rich Love', 'Say It to My Face', 'Handclap Heaven', 'Slow Boat Home']),
  r('golden-hour', 'Theo and the Marigolds', 'Golden Hour Hustle', 1976, 'Soul', 52, ['Golden Hour Hustle', 'Kiss the Dial Tone', 'Velvet Gravity', 'Stay Till the Lights Come Up', 'Marigold Stomp', 'Pocket Full of Sun', 'Closing Time Carol']),
  r('electric-dove', 'Odessa Bright', 'Electric Dove', 1979, 'Soul', 68, ['Electric Dove', 'Mirror Ball Mama', 'Ten Cent Prayer', 'Lovesick Lullaby', 'Go Easy on the Bassline']),
  r('night-signal', 'Kessler Array', 'Night Signal', 1986, 'Electronic', 74, ['Carrier Wave', 'Night Signal', 'Glass Corridor', 'Phase Lock', 'Neon Rain Protocol', 'Static Garden', 'Sleep Mode']),
  r('low-orbit', 'Pavo Lune', 'Low Orbit Disco', 1998, 'Electronic', 85, ['Boarding Pass', 'Low Orbit Disco', 'Zero G Handshake', 'Satellite Kisses', 'Re-entry']),
  r('sixteen-bars', 'Mx. Tessellate', 'Sixteen Bars of Nothing', 2009, 'Electronic', 96, ['Grid Lock', 'Sixteen Bars of Nothing', 'Fold', 'Moire', 'Parallel Parking', 'Subtract', 'Quiet Fan']),
  r('tin-crown', 'The Rusted Hours', 'Tin Crown', 1977, 'Rock', 107, ['Tin Crown', 'Gasoline Saints', 'Two Chords and a Lie', 'Bus Stop Heart', 'Burn the Setlist', 'Wire Fence Wedding']),
  r('loud-weather', 'Harrow & Finch', 'Loud Weather', 1984, 'Rock', 118, ['Thunderhead', 'Loud Weather', 'Postcards from the Pit', 'Hot Glue Halo', 'Seventeen Exits', 'Rattle the Cage', 'Dead Air']),
  r('paper-lions', 'Paper Lions Club', 'Roar, Softly', 1994, 'Rock', 129, ['Roar, Softly', 'Cardboard Kingdom', 'Hand-Me-Down Sky', 'Fuzz Pedal Funeral', 'Ride the Wreckage']),
  r('hollow-pines', 'Wren Alderbrook', 'Hollow Pines', 1969, 'Folk', 133, ['Hollow Pines', 'The Miller\'s Daughter', 'Kettle Song', 'Letters to the Ferryman', 'Thistle and Thaw', 'Home by Lamplight']),
  r('river-ledger', 'Odd Fellows of Marrow Creek', 'The River Ledger', 1974, 'Folk', 146, ['Counting the Cattle', 'River Ledger', 'Barn Dance at Dusk', 'Ash and Honey', 'Lonesome Loom', 'Ballad of the Third Bridge', 'Well Water']),
  r('field-notes', 'Saffi Moorcroft', 'Field Notes', 2016, 'Folk', 157, ['Field Notes', 'Hedgerow Hymn', 'Slow Dawn at Bracken', 'Unlit Lane', 'Ninth Winter']),
  r('glass-weather', 'Aurelio Maze', 'Glass Weather', 1991, 'Ambient', 162, ['Glass Weather', 'Slow Drift Atlas', 'Breathing Room', 'Salt Flat Radio', 'Pale Instruments', 'Long Exposure']),
  r('deep-field', 'Hana Orrin', 'Deep Field Lullabies', 2004, 'Ambient', 178, ['First Light, Far Away', 'Deep Field', 'Cradle of Dust', 'Nine Billion Nights', 'Sleep, Cassiopeia', 'Afterglow']),
  r('mossgarden', 'Lowell Teague', 'Moss Garden Tapes', 2019, 'Ambient', 189, ['Tape One: Rain', 'Tape Two: Fern', 'Tape Three: Stone', 'Tape Four: Mist', 'Tape Five: Return']),
];

/** A stable per-track running time, derived from the record's seed. */
export function trackTime(seed: number, i: number): string {
  const s = 150 + ((seed * 37 + i * 91) % 190);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
