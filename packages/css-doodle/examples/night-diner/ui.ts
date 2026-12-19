// Night diner: the overlay controls (power switch and one chip per tube group), full view only
import type { ShowcaseStage } from '../../shared/showcase-stage.ts';
import { GRPS, GROUP_DEFS, type Grp } from './glyphs.ts';
import { anyLit, type Lit } from './layout.ts';

export interface Actions {
  power(): void;
  toggle(g: Grp): void;
}

export interface Controls {
  sync(lit: Lit): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  parent.append(e);
  return e;
}

export function createControls(stage: ShowcaseStage, parent: HTMLElement, act: Actions): Controls {
  const bar = el('div', 'nd-bar', parent);
  const power = el('button', 'nd-power', bar);
  power.type = 'button';
  power.setAttribute('role', 'switch');
  power.setAttribute('aria-label', 'Power');
  el('span', 'nd-power-knob', power);
  const label = el('span', 'nd-power-label', power);
  power.addEventListener('click', () => act.power(), { signal: stage.signal });

  const chips = el('div', 'nd-chips', bar);
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Tube groups');
  const buttons = GRPS.map((g) => {
    const def = GROUP_DEFS[g];
    const b = el('button', 'nd-chip', chips);
    b.type = 'button';
    b.style.setProperty('--tube', def.color);
    el('i', 'nd-dot', b);
    el('span', '', b).textContent = def.label;
    b.addEventListener('click', () => act.toggle(g), { signal: stage.signal });
    return b;
  });
  const hint = el('p', 'nd-hint', parent);
  hint.append('Tap a tube on the sign to switch it. ');
  el('span', 'nd-keys', hint).textContent = 'Keys: space is the power, 1 to 4 the groups.';

  return {
    sync(lit) {
      const on = anyLit(lit);
      power.setAttribute('aria-checked', String(on));
      label.textContent = on ? 'Power off' : 'Power on';
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(lit[GRPS[i]!])));
    },
  };
}
