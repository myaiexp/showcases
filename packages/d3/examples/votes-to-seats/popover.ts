// The quotient table popover: a district's working, winning cells lit
import * as d3 from 'd3';
import type { Table } from './apportion.ts';
import { PARTIES } from './data.ts';
import type { Box } from './layout.ts';

export interface PopoverContent {
  title: string;
  sub: string;
  table: Table;
}

export interface Popover {
  /** Fills and shows the popover above `anchor`, inside an area `width` px wide. */
  show(content: PopoverContent, anchor: Box, width: number): void;
  hide(): void;
  readonly open: boolean;
}

interface CellData {
  text: string;
  lit: boolean;
  party: number;
  head: boolean;
}

export function createPopover(root: HTMLElement, onClose: () => void): Popover {
  const pop = d3.select(root).append('div').attr('class', 'vs-pop').attr('role', 'dialog').attr('hidden', '');
  const top = pop.append('div').attr('class', 'vs-pop-top');
  const heading = top.append('div').attr('class', 'vs-pop-title');
  const sub = top.append('div').attr('class', 'vs-pop-sub');
  top
    .append('button')
    .attr('class', 'vs-pop-close')
    .attr('type', 'button')
    .attr('aria-label', 'Close')
    .text('×')
    .on('click', onClose);
  const wrap = pop.append('div').attr('class', 'vs-pop-scroll');
  const table = wrap.append('table');
  const head = table.append('thead').append('tr');
  head.append('th');
  head
    .selectAll('th.vs-party')
    .data(PARTIES)
    .join('th')
    .attr('class', 'vs-party')
    .style('--c', (p) => p.color)
    .text((p) => p.short);
  const body = table.append('tbody');
  const note = pop.append('p').attr('class', 'vs-pop-note');
  let open = false;

  return {
    show(content, anchor, areaW) {
      const width = Math.min(areaW - 24, 480);
      const left = Math.max(12, Math.min(areaW - width - 12, anchor.x + anchor.w / 2 - width / 2));
      pop
        .attr('hidden', null)
        .style('width', `${width}px`)
        .style('left', `${left}px`)
        .style('top', '0px')
        .style('max-height', `${Math.max(120, anchor.y - 16)}px`);
      heading.text(content.title);
      sub.text(content.sub);
      note.text(content.table.note);
      body
        .selectAll<HTMLTableRowElement, Table['rows'][number]>('tr')
        .data(content.table.rows, (r) => r.label)
        .join('tr')
        .selectAll<HTMLTableCellElement, CellData>('td')
        .data((r) => [
          { text: r.label, lit: false, party: -1, head: true },
          ...r.cells.map((c, party) => ({ ...c, party, head: false })),
        ])
        .join('td')
        .attr('class', (c) => (c.head ? 'vs-rowhead' : c.lit ? 'is-lit' : null))
        .style('--c', (c) => (c.party >= 0 ? PARTIES[c.party]!.color : null))
        .text((c) => c.text);
      pop.style('top', `${Math.max(8, anchor.y - (pop.node() as HTMLElement).offsetHeight - 8)}px`);
      open = true;
    },
    hide() {
      pop.attr('hidden', '');
      open = false;
    },
    get open() {
      return open;
    },
  };
}
