// Swatches: fabric and finish colours animate across the parts with a stagger
import { motionValue, press, stagger } from 'motion';
import type { Live } from '../../shared/live.ts';
import type { Chair } from './chair.ts';
import { FABRICS, FINISHES, PRODUCT } from './data.ts';
import { formatPrice } from './logic.ts';

export type Kind = 'fabric' | 'finish';

export interface Swatches {
  /** Selects swatch `i` of a kind and animates the chair's materials to it. */
  pick(kind: Kind, i: number): void;
  selected(kind: Kind): number;
  /** Builds the swatch rows into `host` (full view only). */
  build(host: HTMLElement, signal: AbortSignal): void;
  /** Press feedback on the swatch buttons; call inside the piece's one scopeMotion. */
  gestures(): void;
}

/** `price` and `caption` are the readouts to keep current; either may be absent (a card has no price). */
export function createSwatches(chair: Chair, live: Live, price: HTMLElement | null, caption: HTMLElement | null): Swatches {
  const chosen: Record<Kind, number> = { fabric: 0, finish: 0 };
  const shown = motionValue(PRODUCT.base);
  let rows: HTMLElement | null = null;
  if (price) live.onDispose(shown.on('change', (v) => (price.textContent = formatPrice(v))));
  live.onDispose(() => shown.destroy());

  const total = (): number => PRODUCT.base + FABRICS[chosen.fabric]!.price + FINISHES[chosen.finish]!.price;

  const readout = (): void => {
    const f = FABRICS[chosen.fabric]!;
    const l = FINISHES[chosen.finish]!;
    if (caption) caption.textContent = `${f.name} ${f.note.toLowerCase()}, ${l.name.toLowerCase()} legs`;
    if (rows) {
      rows.querySelector('[data-sel="fabric"]')!.textContent = `${f.name} · ${f.note}`;
      rows.querySelector('[data-sel="finish"]')!.textContent = l.name;
      for (const b of rows.querySelectorAll<HTMLElement>('[data-kind]')) b.setAttribute('aria-pressed', String(chosen[b.dataset.kind as Kind] === Number(b.dataset.i)));
    }
  };

  const pick = (kind: Kind, i: number): void => {
    chosen[kind] = i;
    if (kind === 'fabric') {
      // One animate() over the parts: each material tints a beat after the one before, top of the chair down.
      live.slot('swatch:fabric').animate(chair.fabric, { color: FABRICS[i]!.colour }, { duration: 0.55, ease: 'easeOut', delay: stagger(0.07) });
    } else {
      const f = FINISHES[i]!;
      live.slot('swatch:finish').animate(chair.finish, { color: f.colour, roughness: f.rough }, { duration: 0.55, ease: 'easeOut', delay: stagger(0.06, { from: 'center' }) });
    }
    live.slot('price:count').animate(shown, total(), { duration: 0.5, ease: 'easeOut' });
    readout();
  };

  return {
    pick,
    selected: (k) => chosen[k],
    build(host, signal) {
      const row = (kind: Kind, label: string, items: readonly { name: string; colour: string }[]): string =>
        `<div class="cs-row"><span class="cs-rl">${label}</span><span class="cs-sel" data-sel="${kind}"></span>
          <div class="cs-dots">${items.map((it, i) => `<button type="button" class="cs-sw" data-kind="${kind}" data-i="${i}" aria-label="${it.name}" style="--c:${it.colour}"></button>`).join('')}</div></div>`;
      host.innerHTML = row('fabric', 'Fabric', FABRICS) + row('finish', 'Legs and caps', FINISHES);
      rows = host;
      host.addEventListener('click', (e) => {
        const b = (e.target as Element).closest<HTMLElement>('[data-kind]');
        if (b) pick(b.dataset.kind as Kind, Number(b.dataset.i));
      }, { signal });
      readout();
    },
    gestures() {
      if (!rows) return;
      // The press scales a swatch down and lets it spring back. Keys are the swatch's own kind and index.
      press(rows.querySelectorAll('[data-kind]'), (el) => {
        const key = `swatch-press:${(el as HTMLElement).dataset.kind}${(el as HTMLElement).dataset.i}`;
        live.slot(key).animate(el, { scale: 0.86 }, { type: 'spring', visualDuration: 0.18, bounce: 0 });
        return () => live.slot(key).animate(el, { scale: 1 }, { type: 'spring', visualDuration: 0.4, bounce: 0.4 });
      });
    },
  };
}
