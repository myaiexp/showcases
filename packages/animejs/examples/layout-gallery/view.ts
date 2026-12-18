// DOM for the gallery: header controls, one tile per mineral, and the detail card that shares ids with the tiles
import { CATEGORIES, MINERALS, type Mineral, type SortKey } from './data.ts';
import { specimenSvg } from './art.ts';

export interface View {
  root: HTMLElement;
  grid: HTMLElement;
  count: HTMLElement;
  chips: HTMLButtonElement[];
  sorts: HTMLButtonElement[];
  views: HTMLButtonElement[];
  tiles: Map<string, HTMLButtonElement>;
  detail: HTMLElement;
  card: HTMLElement;
  close: HTMLButtonElement;
  hero: { art: HTMLElement; cat: HTMLElement; name: HTMLElement; note: HTMLElement; stats: HTMLElement[] };
}

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  return e;
};

const button = (cls: string, label: string, data: Record<string, string>, inert: boolean): HTMLButtonElement => {
  const b = make('button', cls, label);
  b.type = 'button';
  Object.assign(b.dataset, data);
  b.setAttribute('aria-pressed', 'false');
  if (inert) b.tabIndex = -1;
  return b;
};

const hueVars = (m: Mineral): string => `--h:${m.hue};--s:${m.sat}%`;
const hardness = (m: Mineral): string => `${m.hardness} Mohs`;

function buildTile(m: Mineral): HTMLButtonElement {
  const tile = make('button', 'tile');
  tile.type = 'button';
  tile.dataset.slug = m.slug;
  tile.dataset.layoutId = `t-${m.slug}`;
  tile.setAttribute('aria-label', `${m.name}, ${m.category}, open details`);
  const art = make('div', 'art');
  art.dataset.layoutId = `a-${m.slug}`;
  art.style.cssText = hueVars(m);
  art.innerHTML = specimenSvg(m);
  const cat = make('span', 'tile-cat', m.category);
  cat.dataset.layoutId = `c-${m.slug}`;
  const name = make('span', 'tile-name', m.name);
  name.dataset.layoutId = `n-${m.slug}`;
  const stats = make('span', 'tile-stats');
  stats.innerHTML = `<i class="dot" style="${hueVars(m)}"></i><span>${hardness(m)}</span><span>${m.size} mm</span>`;
  tile.append(art, cat, name, stats);
  return tile;
}

export function buildView(el: HTMLElement, preview: boolean): View {
  const root = make('div', 'lg');
  if (!preview) root.tabIndex = 0;
  else {
    root.inert = true;
    root.setAttribute('aria-hidden', 'true');
  }
  root.setAttribute('aria-label', 'Mineral drawer');

  const head = make('header', 'head');
  const title = make('div', 'title');
  title.append(make('h1', 'title-main', 'The Mineral Drawer'));
  const count = make('span', 'title-count');
  title.append(count);

  const chipRow = make('div', 'chips');
  chipRow.setAttribute('role', 'group');
  chipRow.setAttribute('aria-label', 'Filter by class');
  const chips = ['All', ...CATEGORIES].map((c) => button('chip', c, { cat: c }, preview));
  chipRow.append(...chips);

  const tools = make('div', 'tools');
  const sortSeg = make('div', 'seg');
  sortSeg.setAttribute('role', 'group');
  sortSeg.setAttribute('aria-label', 'Sort by');
  const sortKeys: SortKey[] = ['name', 'size', 'colour'];
  const sorts = sortKeys.map((k) => button('seg-btn', k, { sort: k }, preview));
  sortSeg.append(...sorts);
  const viewSeg = make('div', 'seg');
  viewSeg.setAttribute('role', 'group');
  viewSeg.setAttribute('aria-label', 'View');
  const views = ['grid', 'list'].map((v) => button('seg-btn', v, { view: v }, preview));
  viewSeg.append(...views);
  tools.append(sortSeg, viewSeg);
  head.append(title, chipRow, tools);

  const body = make('div', 'body');
  const grid = make('div', 'grid');
  const tiles = new Map<string, HTMLButtonElement>();
  for (const m of MINERALS) {
    const t = buildTile(m);
    tiles.set(m.slug, t);
    grid.append(t);
  }
  body.append(grid);

  // The detail layer is hidden with visibility, so its elements can pair with the tiles' ids when it opens
  const detail = make('div', 'detail');
  const scrim = make('div', 'scrim');
  const card = make('div', 'card');
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', 'Specimen detail');
  const close = make('button', 'close', 'Close');
  close.type = 'button';
  const heroArt = make('div', 'hero-art');
  const heroCat = make('span', 'detail-cat');
  const heroName = make('h2', 'hero-name');
  const note = make('p', 'detail-note');
  const stats = ['Hardness', 'Size', 'Colour', 'Locality'].map((label, i) => {
    const s = make('div', 'stat');
    s.dataset.i = String(i);
    s.append(make('span', 'stat-label', label), make('span', 'stat-value'));
    return s;
  });
  card.append(heroArt, heroCat, heroName, note, ...stats, close);
  detail.append(scrim, card);

  root.append(head, body, detail);
  el.append(root);
  return { root, grid, count, chips, sorts, views, tiles, detail, card, close, hero: { art: heroArt, cat: heroCat, name: heroName, note, stats } };
}

/** Point the detail card's elements at one mineral: same layout ids as its tile, so the layout morphs between them. */
export function fillDetail(v: View, m: Mineral): void {
  v.card.dataset.layoutId = `t-${m.slug}`;
  const { art, cat, name, note, stats } = v.hero;
  art.dataset.layoutId = `a-${m.slug}`;
  art.style.cssText = hueVars(m);
  art.innerHTML = specimenSvg(m);
  cat.dataset.layoutId = `c-${m.slug}`;
  cat.textContent = m.category;
  name.dataset.layoutId = `n-${m.slug}`;
  name.textContent = m.name;
  note.textContent = m.note;
  [hardness(m), `${m.size} mm across`, m.colour, m.locality].forEach((value, i) => {
    stats[i]!.lastElementChild!.textContent = value;
  });
}
