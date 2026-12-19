// Paper Toss: flick paper into the bin; InertiaPlugin measures the flick, PhysicsProps flies it
import { gsap } from 'gsap';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { createGame, type GhostKind } from './game.ts';
import { buildHud } from './hud.ts';
import { buildScene } from './scene.ts';
import './style.css';

const GHOSTS: GhostKind[] = ['in', 'rim', 'in', 'long', 'in', 'short', 'rim'];

const mount: Mount = (el, { preview, signal }) => {
  const stage = document.createElement('div');
  stage.className = 'stage';
  el.append(stage);

  // Per-throw tweens (flight, outcomes, counters) stay outside the context and go through live
  const live = createLive();
  const ctx = gsap.context(() => {}, el);
  const scene = buildScene(stage, !preview);
  const hud = buildHud(stage, live, !preview);
  const game = createGame({ scene, hud, live, ctx, interactive: !preview });

  const fit = (): void => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w > 0 && h > 0) game.resize(w, h);
    stage.classList.toggle('compact', w < 560);
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(el);

  if (preview) {
    // One repeating timeline for the ghost throws. It is created outside the context and tracked by live:
    // GSAP runs an animation's callbacks inside its creating context, so a context-owned loop would record
    // every throw it starts (flight, outcome, HUD tweens) in ctx.data for as long as it runs.
    let n = 0;
    live.add(
      gsap
        .timeline({ repeat: -1, delay: 0.9 })
        .call(() => game.ghost(GHOSTS[n++ % GHOSTS.length]!), [], 0)
        .to({}, { duration: 3.9 }),
    );
  } else {
    const on = (t: EventTarget, type: string, fn: (e: Event) => void): void => t.addEventListener(type, fn, { signal });
    // Space belongs to the piece while it has focus; a press anywhere inside focuses it
    el.tabIndex = 0;
    el.style.outline = 'none';
    on(el, 'pointerdown', () => el.focus({ preventScroll: true }));
    on(el, 'keydown', (e) => {
      const k = e as KeyboardEvent;
      if (k.metaKey || k.ctrlKey || k.altKey || k.key !== ' ') return;
      if ((k.target as Element).closest('button')) return;
      game.keyThrow();
      k.preventDefault();
    });
    on(hud.buttons.throw!, 'click', () => game.keyThrow());
    on(hud.buttons.reset!, 'click', () => game.reset());
  }

  return () => {
    live.kill();
    ctx.revert();
    game.destroy();
    ro.disconnect();
    el.removeAttribute('tabindex');
    el.style.outline = '';
    stage.remove();
  };
};

export default mount;
