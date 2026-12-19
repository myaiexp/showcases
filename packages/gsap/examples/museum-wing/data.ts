// Museum Wing data: the invented museum, its three rooms and ten paintings (all names are made up)
export type Kind = 'fields' | 'bauhaus' | 'waves' | 'hills' | 'stars';

export interface Painting {
  kind: Kind;
  seed: number;
  /** width / height of the canvas */
  ar: number;
  palette: string[];
  artist: string;
  title: string;
  year: number;
  medium: string;
  movement: string;
  note: string;
}

export interface Room {
  numeral: string;
  name: string;
  wall: string;
  wall2: string;
  floor: string;
  paintings: Painting[];
}

export const MUSEUM = { name: 'Marren Museum of Modern Art', wing: 'The North Wing' };

export const ROOMS: Room[] = [
  {
    numeral: 'I',
    name: 'The Quiet Field',
    wall: '#dcd3c2',
    wall2: '#cfc5b2',
    floor: '#8a7a64',
    paintings: [
      { kind: 'fields', seed: 11, ar: 0.8, palette: ['#c9573b', '#e4a04a', '#5a2f37', '#f0e2c4'], artist: 'Ilse Varga-Moreau', title: 'Afternoon, Eleven Blocks', year: 1962, medium: 'Oil on linen', movement: 'Hush Chroma', note: 'Three stacked fields of heat, brushed until the edges breathe. Painted in one sitting at dusk.' },
      { kind: 'hills', seed: 23, ar: 1.45, palette: ['#f3dcae', '#f0b98a', '#d98a68', '#a65f5e', '#6c4660', '#3b2e4f'], artist: 'Tomas Reyel', title: 'Low Country, Late', year: 1958, medium: 'Oil on board', movement: 'Lowland Stratism', note: 'Six ridges receding into a sky that never quite goes dark.' },
      { kind: 'stars', seed: 37, ar: 1, palette: ['#17202e', '#e8d9b0', '#9bb8c4', '#d98a68'], artist: 'Odile Hartmann', title: 'Orbits for a Small Room', year: 1971, medium: 'Gouache on paper', movement: 'Pale Orbitalism', note: 'Circles that almost touch, joined by the lightest thread of ink.' },
      { kind: 'fields', seed: 52, ar: 1.2, palette: ['#2f4b5d', '#7aa0a8', '#e7e0cf', '#b3453a'], artist: 'Anselm Do', title: 'Harbour, No Ships', year: 1966, medium: 'Oil on canvas', movement: 'Hush Chroma', note: 'A grey-blue tide line with one red thought above it.' },
    ],
  },
  {
    numeral: 'II',
    name: 'Instruments of Order',
    wall: '#34504a',
    wall2: '#2b443f',
    floor: '#1d2e2b',
    paintings: [
      { kind: 'bauhaus', seed: 61, ar: 1, palette: ['#efe6d0', '#c8452f', '#2d4a7a', '#e6b93e', '#1c1b1a'], artist: 'Kasimir Obradovic', title: 'Plan for a Town Clock', year: 1927, medium: 'Oil on panel', movement: 'Kessel School', note: 'Sixteen cells, each a small decision about circle, square and wedge.' },
      { kind: 'bauhaus', seed: 74, ar: 0.75, palette: ['#e8dfc9', '#b9382c', '#27527a', '#d9a62e', '#201f1d'], artist: 'Wilhelmina Strand', title: 'Study in Three Colours', year: 1931, medium: 'Tempera on board', movement: 'Kessel School', note: 'A tall, patient grid. Nothing in it is accidental, and nothing is cold.' },
      { kind: 'waves', seed: 88, ar: 1.25, palette: ['#0f1a1c', '#e9e2cf', '#d8584a'], artist: 'Ruben Achterberg', title: 'Ruled Surface 9', year: 1968, medium: 'Ink on plexiglass', movement: 'Vibrant Ruling', note: 'Sixty lines and one swelling. The eye insists the picture is moving.' },
    ],
  },
  {
    numeral: 'III',
    name: 'Weather Without End',
    wall: '#3e3040',
    wall2: '#342836',
    floor: '#1f1722',
    paintings: [
      { kind: 'waves', seed: 97, ar: 0.9, palette: ['#e9dfc8', '#2b2f5a', '#7d5aa6'], artist: 'Margit Salonen', title: 'Pressure Front', year: 1975, medium: 'Acrylic on canvas', movement: 'Vibrant Ruling', note: 'Isobars drawn by hand, then pulled taut around a single low.' },
      { kind: 'hills', seed: 109, ar: 1.4, palette: ['#38405f', '#7c6a91', '#4d4a74', '#363759', '#262847', '#171a33'], artist: 'Edda Ravensdal', title: 'Storm, Seen From the Ridge', year: 1949, medium: 'Oil on canvas', movement: 'Storm Stratism', note: 'The valley is already in shadow. The hills are still lit from behind.' },
      { kind: 'stars', seed: 121, ar: 1.15, palette: ['#120f1f', '#f0d9a0', '#a0b4d8', '#d8708a'], artist: 'Pell Quillon', title: 'Night Cartography', year: 1983, medium: 'Oil and gold leaf', movement: 'Pale Orbitalism', note: 'A sky charted by someone who has never seen the ground it covers.' },
    ],
  },
];

export const ALL: Painting[] = ROOMS.flatMap((r) => r.paintings);
