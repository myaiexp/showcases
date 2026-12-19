// Disk Map: the centre circle of the rings: the focus (or hovered) name and size, and a tap goes up
import * as d3 from 'd3';
import { colorOf } from './kinds.ts';
import { bytes, labelOf } from './format.ts';
import type { DiskState } from './state.ts';

export interface Hub {
  node: SVGGElement;
  resize(r: number): void;
  paint(): void;
  show(visible: boolean): void;
}

export function createHub(parent: SVGGElement, state: DiskState, interactive: boolean): Hub {
  const g = d3.select(parent).append('g').attr('class', 'hub');
  const disc = g.append('circle').attr('class', 'hub-disc');
  const name = g.append('text').attr('class', 'hub-name').attr('text-anchor', 'middle');
  const size = g.append('text').attr('class', 'hub-size').attr('text-anchor', 'middle');
  const up = g.append('text').attr('class', 'hub-up').attr('text-anchor', 'middle').text('\u2191 up');
  let r = 40;
  if (interactive) {
    g.on('click', () => state.up());
    g.append('title').text('Up one level');
  }
  const paint = (): void => {
    const a = state.analysis;
    const shown = state.shown && a.byPath.has(state.shown) ? state.shown : state.focusPath;
    const node = a.byPath.get(shown);
    const atRoot = state.focusPath === state.root.path;
    const limit = Math.max(5, Math.floor((2 * r * 0.84) / 6.8));
    const label = labelOf(node?.data.name ?? '');
    name.text(label.length > limit ? `${label.slice(0, limit - 1)}\u2026` : label);
    size.text(bytes(node?.data.size ?? 0));
    up.text(atRoot || shown !== state.focusPath ? '' : '\u2191 up');
    const kind = a.kinds.get(state.focusPath) ?? 'other';
    disc.attr('stroke', colorOf(kind, true));
    g.classed('can-up', !atRoot);
    name.attr('y', -3);
    size.attr('y', 13);
    up.attr('y', 28);
  };
  return {
    node: g.node() as SVGGElement,
    resize(radius) {
      r = radius;
      disc.attr('r', r);
      paint();
    },
    paint,
    show: (v) => void g.style('display', v ? '' : 'none'),
  };
}
