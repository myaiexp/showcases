// Particle Type: the bottom bar (word field, transition styles, palette swatches)
import { h } from '../../shared/ui.ts';
import { PALETTES, STYLES, STYLE_LABELS, hex } from './data.ts';

export interface BarHandlers {
  onWord(text: string): void;
  onNext(): void;
  onStyle(i: number): void;
  onPalette(i: number): void;
}

export interface Bar {
  input: HTMLInputElement;
  setStyle(i: number): void;
  setPalette(i: number): void;
}

export function buildBar(root: HTMLElement, on: BarHandlers): Bar {
  const bar = h('div', 'pt-bar', '', root);

  const form = h('div', 'pt-form', '', bar);
  const input = h('input', 'pt-input', '', form);
  input.type = 'text';
  input.maxLength = 10;
  input.placeholder = 'TYPE A WORD';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('aria-label', 'Type a word (up to 10 characters)');
  const form1 = h('button', 'pt-btn pt-go', 'Form', form);
  form1.type = 'button';
  form1.addEventListener('click', () => on.onWord(input.value));
  const next = h('button', 'pt-btn', 'Next', form);
  next.type = 'button';
  next.title = 'Next word';
  next.addEventListener('click', () => on.onNext());

  const styles = h('div', 'pt-group', '', bar);
  styles.setAttribute('role', 'group');
  styles.setAttribute('aria-label', 'Transition style');
  const styleBtns = STYLES.map((s, i) => {
    const b = h('button', 'pt-btn pt-style', '', styles);
    b.type = 'button';
    h('span', '', STYLE_LABELS[s], b);
    h('kbd', '', String(i + 1), b);
    b.addEventListener('click', () => on.onStyle(i));
    return b;
  });

  const pals = h('div', 'pt-group pt-pals', '', bar);
  pals.setAttribute('role', 'group');
  pals.setAttribute('aria-label', 'Palette (P)');
  const palBtns = PALETTES.map((p, i) => {
    const b = h('button', 'pt-swatch', '', pals);
    b.type = 'button';
    b.title = p.name;
    b.setAttribute('aria-label', `Palette ${p.name}`);
    b.style.background = `linear-gradient(135deg, ${hex(p.a)}, ${hex(p.b)})`;
    b.addEventListener('click', () => on.onPalette(i));
    return b;
  });

  const mark = (list: HTMLElement[], i: number): void => {
    list.forEach((b, k) => {
      b.classList.toggle('on', k === i);
      b.setAttribute('aria-pressed', String(k === i));
    });
  };
  return { input, setStyle: (i) => mark(styleBtns, i), setPalette: (i) => mark(palBtns, i) };
}
