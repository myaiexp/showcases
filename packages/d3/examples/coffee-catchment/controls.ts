// The side panel: score rows for every shop, the round counter, the buttons and the sentence
import * as d3 from 'd3';
import { count, percent, PEOPLE, sentence, SHOPS, YOU } from './data.ts';
import type { Game } from './game.ts';

export interface PanelHooks {
  heat(on: boolean): void;
  next(): void;
  reset(): void;
}

export interface Panel {
  node: HTMLDivElement;
  update(): void;
  setBest(best: { count: number } | null): void;
}

const set = (el: Element, text: string): void => {
  if (el.textContent !== text) el.textContent = text;
};

/** `hooks` is null for the card's panel: scores and round only. */
export function createPanel(root: HTMLElement, game: Game, hooks: PanelHooks | null): Panel {
  const node = d3.create('div').attr('class', 'cc-panel').node() as HTMLDivElement;
  const head = d3.select(node).append('div').attr('class', 'cc-head');
  head.append('h2').attr('class', 'cc-title').text('Coffee Catchment');
  const round = head.append('span').attr('class', 'cc-round');
  const rows = d3
    .select(node)
    .append('ul')
    .attr('class', 'cc-scores')
    .selectAll('li')
    .data(SHOPS)
    .join('li')
    .attr('class', (_, i) => (i === YOU ? 'you' : null))
    .style('--c', (d) => d.color);
  rows.append('i').attr('class', 'dot');
  rows.append('span').attr('class', 'name').text((d) => d.name);
  rows.append('span').attr('class', 'n');
  rows.append('span').attr('class', 'pct');
  rows.append('b').attr('class', 'bar').append('u');

  let heatOn = false;
  let best: { count: number } | null = null;
  let bestEl: HTMLParagraphElement | null = null;
  let note: HTMLParagraphElement | null = null;
  let heatBtn: HTMLButtonElement | null = null;
  const buttons: HTMLButtonElement[] = [];
  if (hooks) {
    const actions = d3.select(node).append('div').attr('class', 'cc-actions');
    const button = (label: string, className: string, fn: () => void): HTMLButtonElement => {
      const b = actions.append('button').attr('type', 'button').attr('class', `cc-btn ${className}`).text(label);
      b.on('click', fn);
      return b.node() as HTMLButtonElement;
    };
    heatBtn = button('Heat map', 'heat', () => {
      heatOn = !heatOn;
      heatBtn?.classList.toggle('on', heatOn);
      heatBtn?.setAttribute('aria-pressed', String(heatOn));
      hooks.heat(heatOn);
    });
    heatBtn.setAttribute('aria-pressed', 'false');
    buttons.push(button('Next round', 'next', hooks.next), button('Reset', 'reset', hooks.reset));
    bestEl = d3.select(node).append('p').attr('class', 'cc-best').node() as HTMLParagraphElement;
    note = d3.select(node).append('p').attr('class', 'cc-note').node() as HTMLParagraphElement;
  }
  root.append(node);

  const update = (): void => {
    set(round.node() as Element, `Round ${game.round}`);
    rows.each(function (_, i) {
      const n = game.counts[i] as number;
      const el = d3.select(this);
      set(el.select('.n').node() as Element, count(n));
      set(el.select('.pct').node() as Element, percent(n / PEOPLE));
      el.select<HTMLElement>('u').style('width', `${(100 * n) / PEOPLE}%`);
    });
    if (hooks && note && bestEl) {
      set(note, sentence(game.mood()));
      set(bestEl, heatOn && best ? `Best spot for you: ${count(best.count)} residents (${percent(best.count / PEOPLE)})` : '');
      for (const b of buttons) b.disabled = game.busy && b.classList.contains('next');
    }
  };

  return {
    node,
    update,
    setBest(next) {
      best = next;
      update();
    },
  };
}
