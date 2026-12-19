// Type wall: the overlay panel (text field and preset chips), full view only
import type { ShowcaseStage } from '../../shared/showcase-stage.ts';
import { MAX_LINE, PRESETS } from './wall.ts';

export interface Controls {
  root: HTMLElement;
  /** Puts text in the field without telling the piece. */
  show(text: string): void;
  /** Marks the chip that matches the line. */
  sync(line: string): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  parent?.append(e);
  return e;
}

export function createControls(
  stage: ShowcaseStage,
  parent: HTMLElement,
  act: { line(raw: string): void; preset(line: string): void },
): Controls {
  const root = el('div', 'tw-panel', parent);
  const field = el('label', 'tw-field', root);
  el('span', 'tw-cap', field).textContent = 'Your line';
  const input = el('input', 'tw-input', field);
  input.type = 'text';
  input.maxLength = MAX_LINE;
  input.placeholder = 'Type something';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.enterKeyHint = 'done';
  input.addEventListener('input', () => act.line(input.value), { signal: stage.signal });
  input.addEventListener('keydown', (e) => e.key === 'Enter' && input.blur(), { signal: stage.signal });

  const chips = el('div', 'tw-chips', root);
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Preset lines');
  const buttons = PRESETS.map((p) => {
    const b = el('button', 'tw-chip', chips);
    b.type = 'button';
    b.textContent = p;
    b.addEventListener('click', () => act.preset(p), { signal: stage.signal });
    return b;
  });
  el('p', 'tw-note', root).textContent = 'Tap a letter to knock it.';

  return {
    root,
    show(text) {
      input.value = text;
    },
    sync(line) {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === line)));
    },
  };
}
