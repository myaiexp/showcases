// Crest forge: the overlay panel (name field, sample names, another-crest button), full view only
import type { ShowcaseStage } from '../../shared/showcase-stage.ts';
import { MAX_NAME } from './crest.ts';

export const SAMPLES = ['Hartwell', 'Marguerite', 'Ironwood', 'Lindqvist', 'Okonkwo', 'D\u2019Arcy', 'Vesper', 'Kowalski'];

export interface Actions {
  /** The field's text changed (typing, paste). */
  name(raw: string): void;
  /** A sample chip was pressed. */
  sample(name: string): void;
  /** Strike another crest for the same name. */
  another(): void;
}

export interface Controls {
  root: HTMLElement;
  /** Puts text in the field without telling the piece (the demo types into it). */
  show(text: string): void;
  /** Marks the chip that matches the name and shows how many crests this name has had. */
  sync(name: string, variant: number): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  parent?.append(e);
  return e;
}

export function createControls(stage: ShowcaseStage, parent: HTMLElement, act: Actions): Controls {
  const root = el('div', 'cf-panel', parent);
  const head = el('div', 'cf-head', root);
  el('b', 'cf-title', head).textContent = 'Crest forge';
  el('p', 'cf-lede', head).textContent =
    'Write a name. It becomes the seed, and the arms are drawn from it: the same name always forges the same crest.';

  const field = el('label', 'cf-field', root);
  el('span', 'cf-cap', field).textContent = 'Name to be armed';
  const input = el('input', 'cf-input', field);
  input.type = 'text';
  input.maxLength = MAX_NAME;
  input.placeholder = 'Write a name';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.enterKeyHint = 'done';
  input.setAttribute('autocapitalize', 'words');
  input.addEventListener('input', () => act.name(input.value), { signal: stage.signal });
  input.addEventListener('keydown', (e) => e.key === 'Enter' && input.blur(), { signal: stage.signal });

  const chips = el('div', 'cf-chips', root);
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Sample names');
  const buttons = SAMPLES.map((n) => {
    const b = el('button', 'cf-chip', chips);
    b.type = 'button';
    b.textContent = n;
    b.addEventListener('click', () => act.sample(n), { signal: stage.signal });
    return b;
  });

  el('p', 'cf-note', root).textContent =
    'Division, charges and tinctures are seeded @p picks in the doodle code. Metal always lies on colour, and colour on metal, where a charge crosses the line.';

  const another = el('button', 'cf-another', root);
  another.type = 'button';
  another.addEventListener('click', () => act.another(), { signal: stage.signal });

  return {
    root,
    show(text) {
      input.value = text;
    },
    sync(name, variant) {
      const key = name.trim().toLowerCase();
      buttons.forEach((b) => b.setAttribute('aria-pressed', String((b.textContent ?? '').toLowerCase() === key)));
      another.textContent = variant ? `Another again (no. ${variant + 1})` : 'Strike another crest';
    },
  };
}
