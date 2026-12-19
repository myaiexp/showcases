// Deep Sea Descent: marine snow, a pooled set of flakes drifting up past the descending viewer
import { gsap } from 'gsap';

/**
 * Each flake climbs exactly one wrap range per cycle with a `modifiers` y wrapped by
 * `gsap.utils.wrap`, so the repeat is seamless and no flake is ever created or destroyed.
 * Returns the looping tweens so the descent can speed them up.
 */
export function startSnow(flakes: HTMLElement[], w: number, h: number): gsap.core.Tween[] {
  const wrap = gsap.utils.wrap(-10, h + 10);
  const span = h + 20;
  const tweens: gsap.core.Tween[] = [];
  for (const f of flakes) {
    const size = gsap.utils.random(1.4, 3.8);
    const y0 = gsap.utils.random(-10, h + 10);
    gsap.set(f, { left: gsap.utils.random(0, w), width: size, height: size, opacity: gsap.utils.random(0.25, 0.75) });
    tweens.push(
      gsap.fromTo(
        f,
        { y: y0 },
        { y: y0 - span, duration: gsap.utils.random(10, 22) / (0.6 + size / 4), ease: 'none', repeat: -1, modifiers: { y: gsap.utils.unitize(wrap, 'px') } },
      ),
    );
    gsap.to(f, { x: gsap.utils.random(-16, 16), duration: gsap.utils.random(2.2, 4.5), ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }
  return tweens;
}
