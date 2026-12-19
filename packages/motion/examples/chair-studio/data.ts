// The invented Halden armchair: fabrics, finishes, parts, camera poses, specs
import type { Pose, Vec3 } from './logic.ts';

export const PRODUCT = { name: 'Halden', kind: 'Lounge armchair', base: 640 };

export interface Fabric {
  id: string;
  name: string;
  note: string;
  colour: string;
  price: number;
}
export const FABRICS: readonly Fabric[] = [
  { id: 'oat', name: 'Oat', note: 'Wool bouclé', colour: '#d8c9ae', price: 0 },
  { id: 'moss', name: 'Moss', note: 'Wool bouclé', colour: '#6f7a50', price: 0 },
  { id: 'ink', name: 'Ink', note: 'Wool twill', colour: '#2f3b52', price: 40 },
  { id: 'clay', name: 'Clay', note: 'Linen blend', colour: '#b5654a', price: 40 },
  { id: 'saffron', name: 'Saffron', note: 'Velvet', colour: '#d89b2b', price: 90 },
];

export interface Finish {
  id: string;
  name: string;
  colour: string;
  rough: number;
  price: number;
}
export const FINISHES: readonly Finish[] = [
  { id: 'ash', name: 'Ash', colour: '#cfae83', rough: 0.7, price: 0 },
  { id: 'walnut', name: 'Walnut', colour: '#6b4630', rough: 0.55, price: 60 },
  { id: 'ebony', name: 'Ebonised oak', colour: '#25221f', rough: 0.6, price: 60 },
  { id: 'brass', name: 'Brushed brass', colour: '#b89556', rough: 0.35, price: 120 },
];

export interface PartInfo {
  id: 'legs' | 'frame' | 'seat' | 'back' | 'caps';
  label: string;
  note: string;
  /** Where the part moves when the chair is exploded. */
  away: Vec3;
  /** A point on the part (chair space) the callout points at. */
  anchor: Vec3;
}
export const PARTS: readonly PartInfo[] = [
  { id: 'caps', label: 'Arm caps', note: 'Turned solid wood', away: [0, 0.85, 0], anchor: [0.97, 1.3, 0.35] },
  { id: 'back', label: 'Back cushion', note: 'Feather and foam', away: [0, 0.3, 1.1], anchor: [0, 1.5, -0.35] },
  { id: 'seat', label: 'Seat cushion', note: 'Pocket-sprung core', away: [0, 0.95, 0.2], anchor: [0, 0.95, 0.45] },
  { id: 'frame', label: 'Frame', note: 'Kiln-dried beech', away: [0, 0, 0], anchor: [-0.97, 0.7, 0.2] },
  { id: 'legs', label: 'Legs', note: 'Tapered, 28 cm', away: [0, -0.75, 0], anchor: [0.7, 0.2, 0.7] },
];

/** The camera presets behind the view buttons. */
export const VIEWS = {
  front: { label: 'Front', pose: { pos: [0.4, 1.7, 7.4], look: [0, 0.95, 0] } },
  side: { label: 'Side', pose: { pos: [7.4, 1.7, 0.4], look: [0, 0.95, 0] } },
  detail: { label: 'Detail', pose: { pos: [2.6, 1.9, 3.4], look: [0.5, 0.95, 0.5] } },
} as const satisfies Record<string, { label: string; pose: Pose }>;
export type ViewName = keyof typeof VIEWS;

/** The three-quarter pose the studio opens on. */
export const HOME: Pose = { pos: [4.4, 2.6, 6.3], look: [0, 0.95, 0] };

export interface Chapter {
  title: string;
  lead: string;
  rows: readonly (readonly [string, string])[];
  pose: Pose;
}
export const CHAPTERS: readonly Chapter[] = [
  {
    title: 'Overview',
    lead: 'A low, wide armchair with a deep seat, made for long evenings. Everything on it is a soft edge.',
    rows: [['Width', '86 cm'], ['Depth', '82 cm'], ['Height', '78 cm'], ['Weight', '21 kg']],
    pose: HOME,
  },
  {
    title: 'Frame',
    lead: 'Kiln-dried beech, doweled and glued, with the arms carried on the same frame as the seat so nothing racks.',
    rows: [['Timber', 'Beech, FSC'], ['Joints', 'Dowel and glue'], ['Rating', '120 kg seat']],
    pose: { pos: [6.4, 1.4, 1.6], look: [0, 0.85, 0] },
  },
  {
    title: 'Seat',
    lead: 'A pocket-sprung core under a feather top. It takes a sit, then gives it back slowly.',
    rows: [['Core', '190 springs'], ['Top', 'Feather, 30%'], ['Seat height', '41 cm']],
    pose: { pos: [1.4, 3.7, 3.6], look: [0, 0.8, 0.3] },
  },
  {
    title: 'Fabric',
    lead: 'Woven in Borås from yarn dyed before it is spun. Five colours, tested to 40,000 rubs.',
    rows: [['Rubs', '40,000'], ['Origin', 'Borås'], ['Covers', 'Zipped, washable']],
    pose: { pos: [1.9, 1.9, 2.7], look: [0.5, 1.15, 0.2] },
  },
  {
    title: 'Legs',
    lead: 'Tapered and splayed a few degrees, so the chair looks lighter than it is. Four finishes.',
    rows: [['Height', '28 cm'], ['Taper', '60 to 38 mm'], ['Feet', 'Felt glides']],
    pose: { pos: [2.6, 0.5, 3.6], look: [0.3, 0.3, 0.3] },
  },
];
