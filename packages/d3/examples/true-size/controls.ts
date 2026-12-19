// The side panel: headline, live readout, comparison chips, projection switch, Tissot and Reset
import * as d3 from 'd3';
import { CHIPS, HEADLINE, HINT, KIND_LABEL, readout, STANDFIRST } from './data.ts';
import { centroidOf } from './move.ts';
import { KINDS } from './projections.ts';
import type { MapView } from './view.ts';

export interface Panel {
  node: HTMLDivElement;
  /** Re-reads the view's state into the readout and the controls. */
  update(): void;
}

/** The readout text for the selected country on the map as it stands. */
export function currentReadout(view: MapView): ReturnType<typeof readout> | null {
  const c = view.model.byId.get(view.selected);
  if (!c) return null;
  const at = view.model.isMoved(c.id) ? centroidOf(view.model.land(c.id)) : c.home;
  return readout(view.kind, c.name, c.area, at);
}

export function createPanel(parent: HTMLElement, view: MapView): Panel {
  const root = d3.select(parent).append('div').attr('class', 'ts-panel');
  root.append('h2').attr('class', 'ts-title').text(HEADLINE);
  root.append('p').attr('class', 'ts-lede').text(STANDFIRST);

  const card = root.append('div').attr('class', 'ts-read').attr('aria-live', 'polite');
  const name = card.append('div').attr('class', 'ts-name');
  const area = card.append('div').attr('class', 'ts-area');
  const looks = card.append('p').attr('class', 'ts-looks');
  root.append('p').attr('class', 'ts-hint').text(HINT);

  const group = (label: string): d3.Selection<HTMLDivElement, unknown, null, undefined> => {
    const g = root.append('div').attr('class', 'ts-group');
    g.append('div').attr('class', 'ts-label').text(label);
    return g.append('div').attr('class', 'ts-row');
  };

  const chips = group('Compare')
    .selectAll<HTMLButtonElement, (typeof CHIPS)[number]>('button')
    .data(CHIPS)
    .join('button')
    .attr('type', 'button')
    .attr('class', 'ts-btn ts-chip')
    .text((d) => d.label)
    .on('click', (_e, d) => {
      if (view.busy) return;
      view.select(d.id);
      view.glide(d.id, d.to, 1600);
    });

  const kinds = group('Projection')
    .classed('ts-seg', true)
    .selectAll<HTMLButtonElement, (typeof KINDS)[number]>('button')
    .data(KINDS)
    .join('button')
    .attr('type', 'button')
    .attr('class', 'ts-btn ts-kind')
    .text((k) => KIND_LABEL[k])
    .on('click', (_e, k) => view.morphTo(k, 1300));

  const actions = root.append('div').attr('class', 'ts-row ts-actions');
  const tissot = actions
    .append('button')
    .attr('type', 'button')
    .attr('class', 'ts-btn ts-toggle')
    .text('Tissot circles')
    .on('click', () => view.showTissot(!view.tissot, 500));
  actions
    .append('button')
    .attr('type', 'button')
    .attr('class', 'ts-btn ts-reset')
    .text('Reset')
    .on('click', () => view.reset(900));

  return {
    node: root.node()!,
    update() {
      const r = currentReadout(view);
      if (r) {
        name.text(r.name);
        area.text(r.area);
        looks.text(view.busy ? 'The map is changing shape…' : r.looks);
      }
      chips.classed('on', (d) => d.id === view.selected && view.model.isMoved(d.id));
      kinds.classed('on', (k) => k === view.kind).attr('aria-pressed', (k) => String(k === view.kind));
      tissot.classed('on', view.tissot).attr('aria-pressed', String(view.tissot));
      root.classed('busy', view.busy);
    },
  };
}
