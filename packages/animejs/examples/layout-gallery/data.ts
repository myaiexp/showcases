// The collection: twelve mineral specimens in a drawer, each with the numbers the sorts and the detail use
export type Shape = 'prism' | 'cluster' | 'cube' | 'twin' | 'octa' | 'rhomb' | 'lump' | 'banded' | 'nodules';

export interface Mineral {
  slug: string;
  name: string;
  category: Category;
  /** Specimen width in millimetres: the "size" sort. */
  size: number;
  /** Mohs hardness. */
  hardness: number;
  /** Body colour as a hue in degrees: the "colour" sort walks the wheel. */
  hue: number;
  sat: number;
  colour: string;
  locality: string;
  note: string;
  shape: Shape;
}

export const CATEGORIES = ['Silicates', 'Sulphides', 'Halides', 'Carbonates'] as const;
export type Category = (typeof CATEGORIES)[number];

export const MINERALS: Mineral[] = [
  { slug: 'amethyst', name: 'Amethyst', category: 'Silicates', size: 62, hardness: 7, hue: 280, sat: 46, colour: 'Violet', locality: 'Artigas, Uruguay', shape: 'cluster', note: 'Quartz coloured by iron and natural radiation, growing inward from the wall of a basalt geode.' },
  { slug: 'citrine', name: 'Citrine', category: 'Silicates', size: 48, hardness: 7, hue: 42, sat: 78, colour: 'Honey yellow', locality: 'Minas Gerais, Brazil', shape: 'prism', note: 'Rare in nature. Most citrine on the market is heated amethyst.' },
  { slug: 'rose-quartz', name: 'Rose quartz', category: 'Silicates', size: 70, hardness: 7, hue: 345, sat: 55, colour: 'Blush pink', locality: 'Sapucaia, Brazil', shape: 'lump', note: 'Almost never found as crystals: it forms massive, clouded by microscopic fibres of another mineral.' },
  { slug: 'smoky-quartz', name: 'Smoky quartz', category: 'Silicates', size: 85, hardness: 7, hue: 28, sat: 28, colour: 'Smoke brown', locality: 'Gotthard, Switzerland', shape: 'prism', note: 'Aluminium impurities darkened by natural radiation, in points that can reach the size of a person.' },
  { slug: 'pyrite', name: 'Pyrite', category: 'Sulphides', size: 34, hardness: 6, hue: 52, sat: 82, colour: 'Brass gold', locality: 'Navajún, Spain', shape: 'twin', note: 'Fool\u2019s gold. It grows in near-perfect cubes whose faces carry fine parallel striations.' },
  { slug: 'galena', name: 'Galena', category: 'Sulphides', size: 41, hardness: 2.5, hue: 215, sat: 12, colour: 'Lead grey', locality: 'Joplin, Missouri', shape: 'cube', note: 'The chief ore of lead, and heavy for its size. It cleaves into neat cubes.' },
  { slug: 'cinnabar', name: 'Cinnabar', category: 'Sulphides', size: 28, hardness: 2, hue: 5, sat: 72, colour: 'Vermilion', locality: 'Almad\u00e9n, Spain', shape: 'rhomb', note: 'Mercury sulphide, ground for centuries into the red pigment vermilion.' },
  { slug: 'fluorite', name: 'Fluorite', category: 'Halides', size: 55, hardness: 4, hue: 165, sat: 58, colour: 'Sea green', locality: 'Weardale, England', shape: 'octa', note: 'Cubes cleave into perfect octahedra. Many specimens glow blue under ultraviolet light.' },
  { slug: 'blue-halite', name: 'Blue halite', category: 'Halides', size: 30, hardness: 2, hue: 205, sat: 70, colour: 'Cobalt blue', locality: 'Stassfurt, Germany', shape: 'cube', note: 'Rock salt tinted by lattice defects. It is the only specimen here you could season a meal with.' },
  { slug: 'calcite', name: 'Calcite', category: 'Carbonates', size: 66, hardness: 3, hue: 31, sat: 58, colour: 'Amber', locality: 'Elmwood, Tennessee', shape: 'rhomb', note: 'A clear cleavage block splits what you read through it into two images.' },
  { slug: 'malachite', name: 'Malachite', category: 'Carbonates', size: 52, hardness: 3.5, hue: 145, sat: 60, colour: 'Forest green', locality: 'Katanga, Congo', shape: 'banded', note: 'Copper carbonate laid down in concentric bands as groundwater came and went.' },
  { slug: 'azurite', name: 'Azurite', category: 'Carbonates', size: 38, hardness: 3.5, hue: 232, sat: 66, colour: 'Midnight blue', locality: 'Tsumeb, Namibia', shape: 'nodules', note: 'Deep blue copper carbonate that slowly turns to malachite when it weathers.' },
];

export type SortKey = 'name' | 'size' | 'colour';

export const SORTS: Record<SortKey, (a: Mineral, b: Mineral) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  size: (a, b) => b.size - a.size,
  colour: (a, b) => a.hue - b.hue,
};
