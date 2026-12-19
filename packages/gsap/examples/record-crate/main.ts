// Record Crate: a record-shop browser; Flip moves the sleeves, a Draggable scratches the disc
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { createCrate } from './crate.ts';
import { createDetail } from './detail.ts';
import './style.css';
import './grid.css';
import './detail.css';
import './turntable.css';

gsap.registerPlugin(Flip);

const mount: Mount = (el, { preview, signal }) => {
  const shop = document.createElement('div');
  shop.className = 'shop';
  el.append(shop);

  // Per-input tweens (Flips, opens, closes, spin resumes) stay outside the context and go through live
  const live = createLive();
  const ctx = gsap.context(() => {}, el);

  const crate = createCrate({
    shop,
    preview,
    live,
    signal,
    onOpen: (sleeve) => {
      if (detail.isOpen() || detail.moving()) return;
      crate.settle();
      detail.open(crate.recordOf(sleeve), sleeve);
    },
  });
  const detail = createDetail({ shop, preview, live, ctx });
  detail.layout();

  const ro = new ResizeObserver(() => {
    crate.fit();
    detail.layout();
  });
  ro.observe(el);

  if (preview) {
    // One repeating timeline, tracked by live: a filter cycle, then a record opens and spins, then closes
    let n = 0;
    const openNext = (): void => {
      const list = crate.visible().slice(0, 8);
      const s = list[(n++ * 3) % Math.max(1, list.length)];
      if (!s) return;
      crate.setHot(s);
      crate.settle();
      detail.open(crate.recordOf(s), s);
    };
    // Created outside the context: a timeline's callbacks run with its creating context active,
    // which would file every Flip and open tween they start into ctx.data. live kills it on cleanup.
    live.add(
      gsap
        .timeline({ repeat: -1, delay: 0.8 })
        .call(() => crate.setFilter('Jazz'), [], 0)
        .call(() => crate.setFilter('Electronic'), [], 2.2)
        .call(() => crate.setFilter('Folk'), [], 4.4)
        .call(() => crate.setFilter('All'), [], 6.6)
        .call(openNext, [], 8.6)
        .call(() => detail.close(), [], 13.4)
        .call(() => crate.setHot(null), [], 14.6)
        .to({}, { duration: 0.01 }, 15.8),
    );
  } else {
    const on = (t: EventTarget, type: string, fn: (e: Event) => void): void => t.addEventListener(type, fn, { signal });
    // The piece takes the keys while it has focus; a click or tap anywhere in it focuses it
    el.tabIndex = 0;
    el.style.outline = 'none';
    on(el, 'pointerdown', () => el.focus({ preventScroll: true }));
    on(el, 'click', (e) => {
      if ((e.target as Element).closest('.d-close, .d-slot')) detail.close();
    });
    on(el, 'keydown', (e) => {
      const k = e as KeyboardEvent;
      const t = k.target instanceof Element ? k.target : null;
      if (k.metaKey || k.ctrlKey || k.altKey) return;
      if (detail.isOpen()) {
        if (k.key === 'Escape') detail.close();
        else return;
      } else if (detail.moving()) {
        return;
      } else if (k.key === 'ArrowRight') crate.step(1, 0);
      else if (k.key === 'ArrowLeft') crate.step(-1, 0);
      else if (k.key === 'ArrowDown') crate.step(0, 1);
      else if (k.key === 'ArrowUp') crate.step(0, -1);
      else if (k.key === 'Enter' || k.key === ' ') {
        if (t?.closest('button')) return;
        const s = crate.hot ?? crate.visible()[0];
        if (!s) return;
        crate.setHot(s);
        crate.settle();
        detail.open(crate.recordOf(s), s);
      } else if (k.key === 'Escape') crate.setHot(null);
      else return;
      k.preventDefault();
    });
  }

  return () => {
    live.kill();
    ctx.revert();
    Flip.killFlipsOf(crate.visible());
    ro.disconnect();
    el.removeAttribute('tabindex');
    el.style.outline = '';
    detail.destroy();
    shop.remove();
  };
};

export default mount;
