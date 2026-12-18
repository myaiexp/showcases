// Scene DOM: camera, ground plane, tiles, buildings, trees
import type { Cell, City } from './city.ts';

export const T = 56; // tile edge in px (the same numbers live in style.css)
export const B = 44; // building footprint
export const FLOOR = 15; // one storey in px
const MARGIN = (T - B) / 2;

export interface World {
  cam: HTMLElement;
  plane: HTMLElement;
}

export interface CityDom {
  tiles: HTMLElement[];
  buildings: Map<number, HTMLElement>; // by cell index
  trees: HTMLElement[];
  windows: HTMLElement[];
  water: HTMLElement[];
}

const div = (cls: string, parent?: HTMLElement): HTMLDivElement => {
  const d = document.createElement('div');
  d.className = cls;
  parent?.append(d);
  return d;
};

export const createWorld = (stage: HTMLElement, n: number): World => {
  const cam = div('cam', stage);
  const plane = div('plane', cam);
  plane.style.width = plane.style.height = `${n * T}px`;
  plane.style.left = plane.style.top = `${(-n * T) / 2}px`;
  return { cam, plane };
};

// Fit the whole city to the stage: scale and centre it, leaving room for controls below.
export const fitWorld = (world: World, n: number, w: number, h: number, bottom: number): void => {
  const side = n * T;
  const rise = FLOOR * 5 * 0.87; // how far a typical tall block climbs on screen
  const availH = h - bottom;
  const s = Math.min((w * 0.96) / (side * 1.414), (availH * 0.94) / (side * 0.707 + rise));
  world.cam.style.transform = `translate(${w / 2}px, ${availH / 2 + (rise / 2) * s}px) scale(${s}) rotateX(60deg) rotateZ(-45deg)`;
};

export const makeBuilding = (cell: Cell): HTMLElement => {
  const root = div(`bld t${cell.tint}`);
  root.dataset.i = String(cell.i);
  root.dataset.floors = String(cell.floors || 1);
  root.style.translate = `${cell.c * T + MARGIN}px ${cell.r * T + MARGIN}px`;
  root.style.setProperty('--h', '0');
  for (const side of ['l', 'r']) div('win', div(`face ${side}`, root));
  div('top', root);
  return root;
};

const makeTree = (cell: Cell, at: { x: number; y: number }): HTMLElement => {
  const tree = div('tree');
  tree.style.translate = `${(cell.c + at.x) * T - 10}px ${(cell.r + at.y) * T - 26}px`;
  tree.style.setProperty('--s', '0');
  return tree;
};

export const buildCity = (plane: HTMLElement, city: City): CityDom => {
  const dom: CityDom = { tiles: [], buildings: new Map(), trees: [], windows: [], water: [] };
  for (const cell of city.cells) {
    const tile = div(`tile ${cell.kind} ${cell.road ? `road-${cell.road}` : ''}`, plane);
    tile.dataset.i = String(cell.i);
    tile.style.translate = `${cell.c * T}px ${cell.r * T}px`;
    tile.style.opacity = '0';
    dom.tiles.push(tile);
    if (cell.kind === 'water') dom.water.push(tile);
  }
  for (const cell of city.cells) {
    if (cell.kind === 'building') addBuilding(plane, dom, cell);
    for (const at of cell.trees) {
      const tree = makeTree(cell, at);
      plane.append(tree);
      dom.trees.push(tree);
    }
  }
  return dom;
};

export const addBuilding = (plane: HTMLElement, dom: CityDom, cell: Cell): HTMLElement => {
  const b = makeBuilding(cell);
  plane.append(b);
  dom.buildings.set(cell.i, b);
  dom.windows.push(...b.querySelectorAll<HTMLElement>('.win'));
  return b;
};

export const clearCity = (dom: CityDom): void => {
  for (const group of [dom.tiles, [...dom.buildings.values()], dom.trees]) for (const e of group) e.remove();
};
