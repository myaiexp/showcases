// Deck DOM: pooled card layers, stamps, tally, empty state, buttons
import { CARDS, chartSvg, type CardDef } from './data.ts';

export interface CardView {
  def: CardDef;
  slot: HTMLElement; // stack position, animated with animate() and a stagger
  lift: HTMLElement; // the "rise toward the top" offset, driven by an animatable
  card: HTMLElement; // dragged and tilted
  keepStamp: HTMLElement;
  passStamp: HTMLElement;
  lines: SVGPathElement[];
  halos: SVGCircleElement[];
}

export interface Metrics {
  stageW: number;
  cw: number;
  ch: number;
}

export interface Scene {
  cards: CardView[];
  deck: HTMLElement;
  tally: HTMLElement;
  left: HTMLElement;
  empty: HTMLElement;
  shuffle: HTMLButtonElement | null;
  pass: HTMLButtonElement | null;
  undo: HTMLButtonElement | null;
  keep: HTMLButtonElement | null;
}

const ICONS = {
  pass: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  undo: '<svg viewBox="0 0 24 24"><path d="M9 5L4 10l5 5"/><path d="M4 10h9a6 6 0 0 1 0 9h-3"/></svg>',
  keep: '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 6.2 6.4.6-4.9 4.3 1.5 6.4L12 17.2 6.4 20.5l1.5-6.4L3 9.8l6.4-.6z"/></svg>',
};

const cardHtml = (def: CardDef, i: number): string => `
<div class="slot"><div class="lift"><article class="card" style="--h:${def.hue}">
  <header class="top"><span>No. ${String(i + 1).padStart(2, '0')}</span><span>${def.season}</span></header>
  <div class="art">${chartSvg(def)}</div>
  <h3 class="name">${def.name}</h3>
  <p class="latin">${def.latin}</p>
  <dl class="facts">
    <div><dt>Peak</dt><dd>${def.peak}</dd></div>
    <div><dt>Span</dt><dd>${def.span}</dd></div>
    <div><dt>Seen</dt><dd>${def.seen}</dd></div>
  </dl>
  <span class="stamp keep">Keep</span><span class="stamp pass">Pass</span>
</article></div></div>`;

const button = (cls: string, label: string, icon: string): string =>
  `<button type="button" class="btn ${cls}" aria-label="${label}">${icon}<span>${label}</span></button>`;

export const buildScene = (el: HTMLElement, preview: boolean): Scene => {
  el.innerHTML = `
<div class="stage${preview ? ' is-preview' : ''}">
  <div class="bar"><span class="tally">Kept 0 · Passed 0</span><span class="left"></span></div>
  <div class="deck">${CARDS.map(cardHtml).join('')}</div>
  <div class="empty"><h4>The sky is clear</h4><p>Every chart has been judged.</p>${
    preview ? '' : '<button type="button" class="shuffle">Shuffle the deck</button>'
  }</div>
  ${
    preview
      ? ''
      : `<div class="controls">${button('pass', 'Pass', ICONS.pass)}${button('undo', 'Undo', ICONS.undo)}${button('keep', 'Keep', ICONS.keep)}</div>`
  }
</div>`;
  const q = <T extends HTMLElement>(sel: string): T | null => el.querySelector<T>(sel);
  const cards: CardView[] = [...el.querySelectorAll<HTMLElement>('.slot')].map((slot, i) => ({
    def: CARDS[i]!,
    slot,
    lift: slot.querySelector<HTMLElement>('.lift')!,
    card: slot.querySelector<HTMLElement>('.card')!,
    keepStamp: slot.querySelector<HTMLElement>('.keep')!,
    passStamp: slot.querySelector<HTMLElement>('.pass')!,
    lines: [...slot.querySelectorAll<SVGPathElement>('.ln')],
    halos: [...slot.querySelectorAll<SVGCircleElement>('.halo')],
  }));
  return {
    cards,
    deck: q('.deck')!,
    tally: q('.tally')!,
    left: q('.left')!,
    empty: q('.empty')!,
    shuffle: q<HTMLButtonElement>('.shuffle'),
    pass: q<HTMLButtonElement>('.btn.pass'),
    undo: q<HTMLButtonElement>('.btn.undo'),
    keep: q<HTMLButtonElement>('.btn.keep'),
  };
};

// Sizes every card from the mount element: leaves room for the button row in the full view
export const fit = (el: HTMLElement, scene: Scene, preview: boolean, m: Metrics): void => {
  const w = el.clientWidth;
  const deckH = scene.deck.clientHeight || el.clientHeight - (preview ? 0 : 104);
  const ch = Math.max(120, Math.min(deckH - (preview ? 34 : 58), (w * (preview ? 0.9 : 0.86)) / 0.7, 640));
  m.stageW = w;
  m.ch = ch;
  m.cw = ch * 0.7;
  const stage = scene.deck.parentElement!;
  const s = stage.style;
  s.setProperty('--cw', `${m.cw}px`);
  s.setProperty('--ch', `${m.ch}px`);
  s.setProperty('--fs', `${m.cw / 20}px`);
  stage.classList.toggle('compact', m.cw < 230);
};
