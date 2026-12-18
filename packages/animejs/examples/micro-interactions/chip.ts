// Copy chip: flips its face to "Copied" and back. It never touches the clipboard, it only animates.
import { createTimeline, utils } from 'animejs';
import type { Ctx } from './channels.ts';

const CODE = 'LUMEN-4H7K-92';

export interface Chip {
  el: HTMLButtonElement;
  click(): void;
}

export function mountChip(root: HTMLElement, ctx: Ctx, signal: AbortSignal): Chip {
  const el = root.querySelector<HTMLButtonElement>('.mi-chip')!;
  const face = el.querySelector<HTMLElement>('.mi-chip-face')!;
  const text = el.querySelector<HTMLElement>('.mi-chip-text')!;
  const copy = el.querySelector<SVGElement>('.mi-ic-copy')!;
  const ok = el.querySelector<SVGElement>('.mi-ic-ok')!;
  let flipped = false;
  utils.set(ok, { opacity: 0 });

  const swap = (copied: boolean): void => {
    text.textContent = copied ? 'Copied' : CODE;
    utils.set(copy, { opacity: copied ? 0 : 1 });
    utils.set(ok, { opacity: copied ? 1 : 0 });
    el.dataset.copied = String(copied);
  };

  const flip = (copied: boolean): void => {
    flipped = copied;
    ctx.ch.play(
      el,
      createTimeline()
        .add(face, { rotateX: [0, 90], duration: 150, ease: 'inQuad' })
        .call(() => swap(copied))
        .add(face, { rotateX: [-90, 0], duration: 460, ease: 'outBack' }),
    );
  };

  const click = (): void => {
    if (flipped) return;
    flip(true);
    ctx.toast('Invite code copied', CODE);
    ctx.later(() => flip(false), 1800);
  };
  el.addEventListener('click', click, { signal });
  return { el, click };
}
