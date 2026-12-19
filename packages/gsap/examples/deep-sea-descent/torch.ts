// Deep Sea Descent: the torch (a radial shade whose centre follows the pointer, or drifts on its own) and the creatures' glow
import { gsap } from 'gsap';
import type { Scene } from './scene.ts';

interface Aim {
  x(v: number): unknown;
  y(v: number): unknown;
  m(v: number): unknown;
}

export interface Torch {
  /** Call inside the context: starts the drift, the quickTo setters and the glow. */
  build(w: number, h: number): void;
}

export function createTorch(ui: Scene, preview: boolean, signal: AbortSignal): Torch {
  let aim: Aim | undefined;

  if (!preview) {
    const to = (e: PointerEvent): void => {
      if (e.pointerType === 'touch' || !aim) return;
      const r = ui.root.getBoundingClientRect();
      aim.x(e.clientX - r.left);
      aim.y(e.clientY - r.top);
      aim.m(1);
    };
    ui.root.addEventListener('pointermove', to, { signal });
    ui.root.addEventListener('pointerdown', to, { signal });
    ui.root.addEventListener('pointerleave', () => aim?.m(0), { signal });
  }

  return {
    build(w, h) {
      const t = ui.torch;
      // Two vars drift on their own (different periods, so the path never repeats quickly);
      // the pointer's vars follow it with quickTo; --pm blends from one to the other.
      gsap.set(t, { '--dx': w * 0.3, '--dy': h * 0.55, '--px': w / 2, '--py': h / 2, '--pm': 0 });
      gsap.to(t, { '--dx': w * 0.78, duration: 7.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to(t, { '--dy': h * 0.8, duration: 5.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      aim = {
        x: gsap.quickTo(t, '--px', { duration: 0.4, ease: 'power3' }),
        y: gsap.quickTo(t, '--py', { duration: 0.4, ease: 'power3' }),
        m: gsap.quickTo(t, '--pm', { duration: 0.7, ease: 'power2' }),
      };

      // Bioluminescence: lures and photophores breathe; jellyfish bells pulse; every creature bobs
      gsap.to(
        ui.creatures.flatMap((c) => c.glows),
        { opacity: 0.35, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.27, from: 'random' } },
      );
      gsap.to(
        ui.creatures.flatMap((c) => c.pulses),
        { scaleY: 0.88, scaleX: 1.05, svgOrigin: '60 8', duration: 0.95, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.4 },
      );
      gsap.to(
        ui.creatures.map((c) => c.bob),
        { y: -6, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.35, from: 'random' } },
      );
      // The sunlight: slanted rays sway
      gsap.set(ui.rays, { rotation: 14, transformOrigin: '50% 0%' });
      gsap.to(ui.rays, { xPercent: 12, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 1.3 });
    },
  };
}
