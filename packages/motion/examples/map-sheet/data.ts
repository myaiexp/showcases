// The invented town of Marlow Quay: map size, river, parks and the places on it

export const WORLD = { w: 1200, h: 900 } as const;

export type Category = 'food' | 'parks' | 'culture' | 'shops' | 'transit';
export const CATEGORIES: { id: Category | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'food', label: 'Food' },
  { id: 'parks', label: 'Parks' },
  { id: 'culture', label: 'Culture' },
  { id: 'shops', label: 'Shops' },
  { id: 'transit', label: 'Transit' },
];

/** The river's centre line, west to east; the map smooths it. */
export const RIVER: [number, number][] = [
  [-20, 210],
  [200, 200],
  [380, 290],
  [560, 400],
  [760, 520],
  [980, 640],
  [1220, 700],
];

export interface Park {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
export const PARKS: Park[] = [
  { name: 'Heron Green', x: 90, y: 330, w: 190, h: 150 },
  { name: 'Salt Meadow', x: 800, y: 130, w: 210, h: 140 },
  { name: 'Lamp Hill', x: 640, y: 690, w: 170, h: 130 },
];

/** Street positions: horizontals by y, verticals by x. */
export const STREETS = { rows: [70, 170, 280, 390, 500, 610, 720, 830], cols: [60, 190, 320, 450, 580, 710, 840, 970, 1100] } as const;

export const DISTRICTS: { name: string; x: number; y: number }[] = [
  { name: 'OLD QUAY', x: 330, y: 120 },
  { name: 'THE TERRACES', x: 940, y: 400 },
  { name: 'WESTFIELD', x: 150, y: 600 },
];

export interface Place {
  id: string;
  name: string;
  cat: Category;
  x: number;
  y: number;
  /** Zoom the camera flies to. */
  zoom: number;
  rating: number;
  hours: string;
  walk: string;
  blurb: string;
}

export const PLACES: Place[] = [
  { id: 'brine', name: 'Brine & Bread', cat: 'food', x: 255, y: 135, zoom: 1.9, rating: 4.7, hours: 'Open until 22:00', walk: '4 min', blurb: 'Sourdough in the morning, grilled mackerel by night, tables on the quay wall.' },
  { id: 'heron', name: 'Heron Green', cat: 'parks', x: 185, y: 405, zoom: 1.7, rating: 4.6, hours: 'Always open', walk: '9 min', blurb: 'A wide lawn with a duck pond, a bandstand and the best sunset seat in town.' },
  { id: 'ledger', name: 'The Ledger Museum', cat: 'culture', x: 515, y: 220, zoom: 2.0, rating: 4.5, hours: 'Open until 17:00', walk: '6 min', blurb: 'Three floors of ship logs, tide tables and the town\'s oldest map.' },
  { id: 'tidewater', name: 'Tidewater Books', cat: 'shops', x: 385, y: 450, zoom: 2.1, rating: 4.8, hours: 'Open until 19:00', walk: '5 min', blurb: 'Second-hand charts, poetry and a cat called Sextant.' },
  { id: 'central', name: 'Marlow Central', cat: 'transit', x: 640, y: 330, zoom: 1.8, rating: 4.1, hours: 'Trains 05:10 to 23:40', walk: '8 min', blurb: 'The terminus: four platforms, a clock tower and a kiosk that sells hot chestnuts.' },
  { id: 'salt', name: 'Salt Meadow', cat: 'parks', x: 905, y: 205, zoom: 1.7, rating: 4.4, hours: 'Always open', walk: '14 min', blurb: 'Reed beds and a boardwalk loop, quiet even on market day.' },
  { id: 'lantern', name: 'Lantern Noodle Bar', cat: 'food', x: 450, y: 575, zoom: 2.2, rating: 4.6, hours: 'Open until 23:00', walk: '7 min', blurb: 'Twelve stools, one big pot, no menu. Ask for the green broth.' },
  { id: 'gallery', name: 'Kiln Street Gallery', cat: 'culture', x: 835, y: 335, zoom: 2.0, rating: 4.3, hours: 'Open until 18:00', walk: '12 min', blurb: 'A converted pottery with rotating shows and a working glaze studio.' },
  { id: 'arcade', name: 'Weaver\'s Arcade', cat: 'shops', x: 975, y: 505, zoom: 2.1, rating: 4.2, hours: 'Open until 20:00', walk: '16 min', blurb: 'Glass-roofed lane of fifty small shops: wool, tea, bicycles, kites.' },
  { id: 'ferry', name: 'Quay Ferry Landing', cat: 'transit', x: 700, y: 440, zoom: 1.9, rating: 4.0, hours: 'Boats every 20 min', walk: '10 min', blurb: 'Cross-river ferry to the Terraces, bikes allowed on the lower deck.' },
  { id: 'lamp', name: 'Lamp Hill', cat: 'parks', x: 725, y: 755, zoom: 1.8, rating: 4.9, hours: 'Always open', walk: '19 min', blurb: 'The highest point in town. Bring a flask; the lamps come on at dusk.' },
  { id: 'cinder', name: 'Cinder Coffee', cat: 'food', x: 125, y: 700, zoom: 2.2, rating: 4.4, hours: 'Open until 16:00', walk: '15 min', blurb: 'Roasted in the back room; the cardamom bun sells out by ten.' },
  { id: 'market', name: 'Fish Market Hall', cat: 'shops', x: 580, y: 140, zoom: 2.0, rating: 4.5, hours: 'Open until 14:00', walk: '5 min', blurb: 'Iron-framed hall, auction at dawn, smoked eel to take away.' },
  { id: 'west', name: 'Westfield Halt', cat: 'transit', x: 320, y: 790, zoom: 1.8, rating: 3.9, hours: 'Trains 06:00 to 22:00', walk: '18 min', blurb: 'A single platform and a very good waiting-room stove.' },
];

export const placeById = (id: string): Place => PLACES.find((p) => p.id === id)!;
