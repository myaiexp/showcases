// Endpapers: the bench panel (pull button, ink chips, paint dish, drops, comb and cloth chips)
import { CLOTHS, COMBS, DROPS, INKS, MIX, type BenchState } from './endpapers.ts';

export interface PanelHandlers {
  pull(): void;
  ink(i: number): void;
  blend(): void;
  mix(i: number): void;
  drops(i: number): void;
  comb(i: number): void;
  cloth(i: number): void;
}

export interface Panel {
  el: HTMLElement;
  /** The box the paint dish's doodle goes in. */
  dish: HTMLElement;
  mark(s: BenchState): void;
}

function button(label: string, cls: string, signal: AbortSignal, on: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.append(label);
  b.addEventListener('click', on, { signal });
  return b;
}

function section(title: string): { wrap: HTMLElement; row: HTMLElement } {
  const wrap = document.createElement('div');
  wrap.className = 'ep-group';
  const h = document.createElement('span');
  h.className = 'ep-title';
  h.textContent = title;
  const row = document.createElement('div');
  row.className = 'ep-row';
  wrap.append(h, row);
  return { wrap, row };
}

function chips(
  row: HTMLElement,
  labels: readonly string[],
  signal: AbortSignal,
  on: (i: number) => void,
  swatch?: (i: number) => string,
): (pressed: (i: number) => boolean) => void {
  const list = labels.map((label, i) => {
    const b = button(swatch ? '' : label, swatch ? 'ep-chip ep-dot' : 'ep-chip', signal, () => on(i));
    if (swatch) {
      b.style.setProperty('--ink', swatch(i));
      b.setAttribute('aria-label', label);
      b.title = label;
    }
    row.append(b);
    return b;
  });
  return (pressed) => list.forEach((b, i) => b.setAttribute('aria-pressed', String(pressed(i))));
}

export function createPanel(parent: HTMLElement, on: PanelHandlers, signal: AbortSignal): Panel {
  const el = document.createElement('div');
  el.className = 'ep-panel';
  const pull = button('Pull a sheet', 'ep-pull', signal, on.pull);

  const inks = section('Inks');
  const markInks = chips(inks.row, INKS.map((i) => i.label), signal, on.ink, (i) => INKS[i]!.color);

  const paint = section('Mix');
  const dish = document.createElement('div');
  dish.className = 'ep-dish';
  const steps = document.createElement('div');
  steps.className = 'ep-steps';
  const markMix = chips(steps, MIX.map((p) => `${p}% of the first ink`), signal, on.mix, () => 'transparent');
  dish.append(steps);
  const blend = button('Third ink', 'ep-chip ep-blend', signal, on.blend);
  paint.row.append(dish, blend);

  const drops = section('Drops');
  const markDrops = chips(drops.row, DROPS.map((d) => d.label), signal, on.drops);
  const comb = section('Comb');
  const markComb = chips(comb.row, COMBS.map((c) => c.label), signal, on.comb);
  const cloth = section('Cloth');
  const markCloth = chips(cloth.row, CLOTHS.map((c) => c.label), signal, on.cloth, (i) => CLOTHS[i]!.chip);

  inks.wrap.classList.add('ep-stack');
  el.append(pull, inks.wrap, paint.wrap, drops.wrap, comb.wrap, cloth.wrap);
  parent.append(el);
  return {
    el,
    dish,
    mark(s) {
      markInks((i) => s.inks.includes(i));
      markMix((i) => s.blend && i === s.mix);
      blend.setAttribute('aria-pressed', String(s.blend));
      markDrops((i) => i === s.drops);
      markComb((i) => i === s.comb);
      markCloth((i) => i === s.cloth);
    },
  };
}
