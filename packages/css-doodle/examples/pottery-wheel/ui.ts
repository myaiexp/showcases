// Pottery wheel: the bench's controls (form chips, glaze chips, the kiln button), full view only
import type { ShowcaseStage } from '../../shared/showcase-stage.ts';
import { GLAZES } from './glazes.ts';
import { FORMS } from './profile.ts';

export interface Actions {
  form(i: number): void;
  glaze(id: string): void;
  fire(): void;
}

export interface Controls {
  root: HTMLElement;
  /** Marks the chips that match the current state. */
  sync(s: { form: number; glaze: string; fired: boolean }): void;
}

function button(stage: ShowcaseStage, cls: string, label: string, on: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.textContent = label;
  b.addEventListener('click', on, { signal: stage.signal });
  return b;
}

function group(label: string, cls: string): HTMLElement {
  const g = document.createElement('div');
  g.className = `pw-group ${cls}`;
  g.setAttribute('role', 'group');
  g.setAttribute('aria-label', label);
  const cap = document.createElement('span');
  cap.className = 'pw-cap';
  cap.textContent = label;
  g.append(cap);
  return g;
}

export function createControls(stage: ShowcaseStage, parent: HTMLElement, act: Actions): Controls {
  const root = document.createElement('div');
  root.className = 'pw-controls';

  const forms = group('Form', 'pw-forms');
  const formBtns = FORMS.map((f, i) => button(stage, 'pw-chip', f.name, () => act.form(i)));
  forms.append(...formBtns);

  const glazes = group('Glaze', 'pw-glazes');
  const glazeBtns = GLAZES.map((g) => {
    const b = button(stage, 'pw-chip pw-glaze', g.name, () => act.glaze(g.id));
    b.style.setProperty('--a', g.swatch[0]);
    b.style.setProperty('--b', g.swatch[1]);
    b.dataset.glaze = g.id;
    return b;
  });
  glazes.append(...glazeBtns);

  const fire = button(stage, 'pw-fire', 'Fire the kiln', act.fire);
  root.append(forms, glazes, fire);
  parent.append(root);

  return {
    root,
    sync(s) {
      formBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === s.form)));
      glazeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.glaze === s.glaze)));
      fire.textContent = s.fired ? 'Back to the wheel' : 'Fire the kiln';
      fire.setAttribute('aria-pressed', String(s.fired));
    },
  };
}
