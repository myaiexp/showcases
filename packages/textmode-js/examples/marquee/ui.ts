// The marquee's overlay controls (full view only): title input, pattern chips, colour swatches, Fix bulbs
import { COLOR_SETS, PATTERNS, type ColorSet, type PatternId } from './patterns.ts';

export interface UiHandlers {
  onTitle(raw: string): void;
  onShuffle(): void;
  onPattern(id: PatternId): void;
  onColors(id: ColorSet): void;
  onFix(): void;
  /** Any touch of the controls: the autopilot steps aside. */
  onUse(): void;
}

export interface Ui {
  bar: HTMLElement;
  /** Reflects state the autopilot changed: title, pattern, colours and the dead-bulb count. */
  sync(s: { title: string; pattern: PatternId; colors: ColorSet; dead: number }): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement, text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  parent.append(e);
  return e;
}

export function createUi(root: HTMLElement, h: UiHandlers, signal: AbortSignal): Ui {
  const bar = el('div', 'mq-bar', root);
  bar.addEventListener('pointerdown', () => h.onUse(), { signal });

  const title = el('input', 'mq-title', bar);
  title.type = 'text';
  title.maxLength = 40;
  title.spellcheck = false;
  title.autocomplete = 'off';
  title.setAttribute('aria-label', 'Title on the sign');
  title.placeholder = 'Type a title';
  title.addEventListener('input', () => h.onTitle(title.value), { signal });
  const shuffle = el('button', 'mq-btn mq-shuffle', bar, 'Shuffle');
  shuffle.type = 'button';
  shuffle.title = 'Next film';
  shuffle.addEventListener('click', () => h.onShuffle(), { signal });

  const patterns = el('div', 'mq-group', bar);
  patterns.setAttribute('role', 'group');
  patterns.setAttribute('aria-label', 'Pattern');
  const patternBtns = new Map<PatternId, HTMLButtonElement>();
  for (const p of PATTERNS) {
    const b = el('button', 'mq-btn mq-chip', patterns, p.label);
    b.type = 'button';
    b.addEventListener('click', () => h.onPattern(p.id), { signal });
    patternBtns.set(p.id, b);
  }

  const colors = el('div', 'mq-group mq-colors', bar);
  colors.setAttribute('role', 'group');
  colors.setAttribute('aria-label', 'Bulb colour');
  const colorBtns = new Map<ColorSet, HTMLButtonElement>();
  for (const c of COLOR_SETS) {
    const b = el('button', 'mq-btn mq-swatch', colors);
    b.type = 'button';
    b.title = c.label;
    b.setAttribute('aria-label', c.label);
    b.style.setProperty('--bulb', c.swatch);
    if (c.id === 'redwhite') b.style.setProperty('--bulb2', '#fff1e4');
    b.addEventListener('click', () => h.onColors(c.id), { signal });
    colorBtns.set(c.id, b);
  }

  const fix = el('button', 'mq-btn mq-fix', bar, 'Fix bulbs');
  fix.type = 'button';
  fix.addEventListener('click', () => h.onFix(), { signal });

  return {
    bar,
    sync(s) {
      if (document.activeElement !== title && title.value !== s.title) title.value = s.title;
      for (const [id, b] of patternBtns) b.setAttribute('aria-pressed', String(id === s.pattern));
      for (const [id, b] of colorBtns) b.setAttribute('aria-pressed', String(id === s.colors));
      fix.disabled = s.dead === 0;
      fix.textContent = s.dead ? `Fix bulbs (${s.dead})` : 'Fix bulbs';
    },
  };
}
