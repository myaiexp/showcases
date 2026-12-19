// Disk Map: the side panel: freed bytes, breadcrumb, search, view toggle, the largest items and the trash
import * as d3 from 'd3';
import { bytes, labelOf } from './format.ts';
import { colorOf } from './kinds.ts';
import { createLegend, KIND_PHRASE } from './legend.ts';
import type { Change, DiskState, Mode, TrashItem } from './state.ts';
import { countFiles, type DiskNode } from './tree.ts';

export interface Panel {
  node: HTMLElement;
  setRows(n: number): void;
  update(change: Change): void;
}

const pct = d3.format('.1%');

export function createPanel(parent: HTMLElement, state: DiskState, preview: boolean): Panel {
  const root = d3.select(parent).append('div').attr('class', 'dm-panel');
  let rows = 8;
  let shownFreed = 0;
  const head = root.append('header').attr('class', 'dm-head');
  head.append('h2').attr('class', 'dm-title').text('Where did the space go?');
  const lede = head.append('p').attr('class', 'dm-lede');

  const stats = root.append('div').attr('class', 'dm-stats');
  const stat = stats.append('div').attr('class', 'dm-stat');
  stat.append('span').attr('class', 'k').text('Freed');
  const freedEl = stat.append('strong').attr('class', 'v').text('0 B');
  const undoLast = stats.append('button').attr('type', 'button').attr('class', 'dm-btn').text('Undo').on('click', () => state.undoLast());

  const crumbs = root.append('nav').attr('class', 'dm-crumbs').attr('aria-label', 'Folder path');

  const tools = root.append('div').attr('class', 'dm-tools');
  const field = tools.append('label').attr('class', 'dm-search');
  const input = field.append('input').attr('type', 'search').attr('placeholder', 'Search names').attr('aria-label', 'Search names').attr('autocomplete', 'off');
  const count = field.append('span').attr('class', 'dm-count');
  input.on('input', () => state.search((input.node() as HTMLInputElement).value));
  const seg = tools.append('div').attr('class', 'dm-seg').attr('role', 'group').attr('aria-label', 'Map style');
  const modes: [Mode, string][] = [['rings', 'Rings'], ['tiles', 'Tiles']];
  const segBtns = seg
    .selectAll('button')
    .data(modes)
    .join('button')
    .attr('type', 'button')
    .text((m) => m[1])
    .on('click', (_e, m) => state.setMode(m[0]));

  const listBox = root.append('section').attr('class', 'dm-sec dm-list');
  listBox.append('h3').text('Largest in this folder');
  const list = listBox.append('ul').attr('class', 'dm-rows');
  const legendBox = root.append('div').attr('class', 'dm-sec');
  createLegend(legendBox.node() as HTMLElement);
  const trashBox = root.append('section').attr('class', 'dm-sec dm-trash');
  trashBox.append('h3').text('Trash');
  const trashList = trashBox.append('ul').attr('class', 'dm-rows dm-tr');
  const empty = trashBox.append('p').attr('class', 'dm-empty').text('Nothing deleted yet. Delete the biggest item and watch the map re-flow.');

  const paintLede = (): void => {
    const n = state.focusNode();
    const total = state.root.size;
    const kind = state.analysis.kinds.get(n.path) ?? 'other';
    const share = total > 0 ? pct(n.size / total) : '0%';
    lede.text(n === state.root ? `${bytes(n.size)} across ${d3.format(',')(countFiles(n))} files, mostly ${KIND_PHRASE[kind]}. Tap ${state.mode === 'tiles' ? 'a tile' : 'an arc'} to zoom in, ${state.mode === 'tiles' ? 'a crumb' : 'the centre'} to come back.` : `${labelOf(n.name)} holds ${bytes(n.size)}, ${share} of the disk, mostly ${KIND_PHRASE[kind]}.`);
  };
  const paintCrumbs = (): void => {
    const parts = state.focusPath.split('/');
    const items = parts.map((name, i) => ({ name, path: parts.slice(0, i + 1).join('/'), last: i === parts.length - 1 }));
    crumbs
      .selectAll<HTMLButtonElement, (typeof items)[number]>('button')
      .data(items, (c) => c.path)
      .join('button')
      .attr('type', 'button')
      .attr('class', 'dm-crumb')
      .attr('aria-current', (c) => (c.last ? 'page' : null))
      .property('disabled', (c) => c.last)
      .text((c) => labelOf(c.name))
      .attr('title', (c) => (c.name === '~' ? '~ (your home folder)' : null))
      .on('click', (_e, c) => state.focus(c.path))
      .order();
  };
  const paintList = (): void => {
    const top = state.largest(rows);
    const biggest = top[0]?.size || 1;
    const li = list
      .selectAll<HTMLLIElement, DiskNode>('li')
      .data(top, (d) => d.path)
      .join((enter) => {
        const r = enter.append('li').attr('class', 'dm-row');
        r.append('i').attr('class', 'sw');
        r.append('button').attr('type', 'button').attr('class', 'nm');
        r.append('span').attr('class', 'sz');
        r.append('button').attr('type', 'button').attr('class', 'dm-btn del').text('Delete');
        r.append('i').attr('class', 'bar');
        return r;
      })
      .order();
    li.on('pointerenter', (e: PointerEvent, d) => e.pointerType === 'mouse' && state.hover(d.path)).on('pointerleave', () => state.hover(null));
    li.select<HTMLElement>('.sw').style('background', (d) => colorOf(d.kind ?? state.analysis.kinds.get(d.path) ?? 'other', !!d.children));
    li.select<HTMLButtonElement>('.nm')
      .text((d) => (d.children ? `${d.name}/` : d.name))
      .attr('title', (d) => d.path)
      .on('click', (_e, d) => (d.children ? state.focus(d.path) : state.pin(d.path)));
    li.select('.sz').text((d) => bytes(d.size));
    li.select<HTMLButtonElement>('.del').attr('aria-label', (d) => `Delete ${d.name}`).on('click', (_e, d) => state.remove(d.path));
    li.select<HTMLElement>('.bar').transition('bar').duration(450).style('transform', (d) => `scaleX(${d.size / biggest})`);
    list.classed('is-empty', top.length === 0);
  };
  const paintTrash = (): void => {
    const items = state.trash.slice(0, 8);
    const li = trashList
      .selectAll<HTMLLIElement, TrashItem>('li')
      .data(items, (t) => t.path)
      .join((enter) => {
        const r = enter.append('li').attr('class', 'dm-row');
        r.append('span').attr('class', 'nm');
        r.append('span').attr('class', 'sz');
        r.append('button').attr('type', 'button').attr('class', 'dm-btn undo').text('Undo');
        return r;
      })
      .order();
    li.select('.nm').text((t) => (t.dir ? `${t.name}/` : t.name));
    li.select('.sz').text((t) => bytes(t.size));
    li.select<HTMLButtonElement>('.undo').attr('aria-label', (t) => `Restore ${t.name}`).on('click', (_e, t) => state.undo(t.path));
    empty.style('display', items.length ? 'none' : '');
    undoLast.property('disabled', state.trash.length === 0);
    const from = shownFreed;
    const to = state.freed;
    freedEl.transition('freed').duration(500).tween('text', function () {
      const i = d3.interpolateNumber(from, to);
      return (t) => {
        shownFreed = i(t);
        this.textContent = bytes(shownFreed);
      };
    });
    stat.attr('title', state.trash.length ? `${state.trash.length} in trash` : '');
  };
  const paintMode = (): void => {
    segBtns.classed('on', (m) => m[0] === state.mode).attr('aria-pressed', (m) => String(m[0] === state.mode));
  };
  const paintCount = (): void => {
    const n = state.matchCount();
    count.text(state.query ? (n === 0 ? 'no match' : `${n} ${n === 1 ? 'match' : 'matches'}`) : '');
  };
  const paintAll = (): void => {
    paintLede();
    paintCrumbs();
    paintList();
    paintTrash();
    paintMode();
    paintCount();
  };
  paintAll();
  root.classed('is-preview', preview);
  return {
    node: root.node() as HTMLElement,
    setRows(n) {
      if (n === rows) return;
      rows = n;
      paintList();
    },
    update(change) {
      if (change === 'zoom') {
        paintLede();
        paintCrumbs();
        paintList();
      } else if (change === 'tree') {
        paintLede();
        paintCrumbs();
        paintList();
        paintTrash();
        paintCount();
      } else if (change === 'mode') {
        paintMode();
        paintLede();
      } else if (change === 'query') {
        paintCount();
      } else {
        list.selectAll('li').classed('hot', (d) => (d as DiskNode).path === state.shown);
      }
    },
  };
}
