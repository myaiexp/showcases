// Pointer Rope: a bioluminescent creature made of 40 chained animatables that follows the pointer
import { animate, createAnimatable, createScope, createTimer, stagger, utils } from 'animejs';
import type { AnimatableObject, AnimatableProperty } from 'animejs';
import type { Mount } from '@/types.ts';
import { trackPointer, type Aim } from './input.ts';
import { createRenderer } from './render.ts';
import { buildScene, RINGS } from './scene.ts';
import { cloneLook, POINTS, SPECIES } from './species.ts';
import './style.css';
import './hud.css';

type Link = AnimatableObject & { x: AnimatableProperty; y: AnimatableProperty };
type Anim = ReturnType<typeof animate>;

const mount: Mount = (el, { preview, signal }) => {
  const scene = buildScene(el, preview);
  const draw = createRenderer(scene);
  const look = cloneLook(SPECIES[0]!.look);
  let w = el.clientWidth || 560;
  let h = el.clientHeight || 320;
  let scale = 1;
  let lag = 1; // small stages move slowly, so the links take longer to keep the body long
  const fit = (): void => {
    w = el.clientWidth || w;
    h = el.clientHeight || h;
    scale = utils.clamp(Math.min(w, h) / 520, 0.6, 1.25);
    lag = utils.clamp(900 / w, 1, 2.2);
    draw.resize(w, h);
  };
  fit();

  // The body: 40 plain objects trailing off to the left of the start point. glow[i]! is the pulse at link i.
  const pts = Array.from({ length: POINTS }, (_, i) => ({ x: w * 0.5 - i * 7 * scale, y: h * 0.5 }));
  const glow = Array.from({ length: POINTS }, () => ({ v: 0 }));
  const rings = Array.from({ length: RINGS }, () => ({ r: 0, o: 0 }));
  let ringAnims: (Anim | null)[] = rings.map(() => null);
  let ringNext = 0;
  let pulseAnim: Anim | null = null;
  let morph: Anim | null = null;

  const scope = createScope({ root: el });
  let links: Link[] = [];
  scope.add(() => {
    // One animatable per link. Link 0 chases the aim; link i chases link i-1.
    links = pts.map(p => createAnimatable(p, { x: 200, y: 200, ease: 'out(2)' }) as Link);
    animate(scene.svg, { opacity: [0, 1], duration: 900, ease: 'outQuad' });
    // Light shafts sway on their own slow loops
    scene.rays.forEach((ray, i) => {
      utils.set(ray, { left: `${18 + i * 30}%` });
      animate(ray, {
        rotate: [-9 + i * 3, 9 + i * 3],
        opacity: [0.35, 0.8],
        duration: 7000 + i * 2300,
        ease: 'inOutSine',
        alternate: true,
        loop: true,
      });
    });
  });

  /** The pulse: a stagger sends a bulge down the body, and a ring spreads from the head. */
  const pulse = (): void => {
    pulseAnim = animate(glow, {
      v: [{ to: 1, duration: 150, ease: 'outQuad' }, { to: 0, duration: 800, ease: 'outCubic' }],
      delay: stagger(26),
    });
    const k = ringNext++ % RINGS;
    const ring = rings[k]!;
    ringAnims[k]?.cancel();
    ring.r = 0;
    ring.o = 0.7;
    ringAnims[k] = animate(ring, { r: 150 * scale, o: 0, duration: 1100, ease: 'outCubic' });
  };

  const pick = (index: number): void => {
    const sp = SPECIES[index]!;
    scene.picks.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === index));
    });
    if (scene.name && scene.note) {
      scene.name.textContent = sp.name;
      scene.note.textContent = sp.note;
    }
    morph?.cancel();
    morph = animate(look, { ...sp.look, duration: 1200, ease: 'inOutQuart' });
    pulse();
  };

  const aim: Aim = { x: w / 2, y: h / 2, led: false };
  const pointer = trackPointer(scene.stage, signal, () => pulse());
  let prev = performance.now();
  let nextAuto = prev + 1500;

  // The timer is the heartbeat: re-aim the chain, then paint, once per frame
  const timer = createTimer({
    loop: true,
    duration: 1000,
    onUpdate: () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      pointer.aim(now, w, h, aim);
      const head = links[0]!;
      head.x(aim.x, 150 + look.dur * lag);
      head.y(aim.y, 150 + look.dur * lag);
      for (let i = 1; i < POINTS; i++) {
        // each link takes a little longer than the one ahead, which is what makes the tail lag, whip and coil
        const d = look.dur * lag * (1 + look.grow * i);
        const link = links[i]!;
        link.x(pts[i - 1]!.x, d);
        link.y(pts[i - 1]!.y, d);
      }
      if (preview && now > nextAuto) {
        nextAuto = now + utils.random(2600, 3800);
        pulse();
      }
      draw.draw(pts, glow, look, now / 1000, scale);
      draw.drift(dt, now / 1000);
      scene.rings.forEach((c, i) => {
        c.setAttribute('cx', String(utils.round(pts[0]!.x, 1)));
        c.setAttribute('cy', String(utils.round(pts[0]!.y, 1)));
        c.setAttribute('r', String(utils.round(rings[i]!.r, 1)));
        c.setAttribute('opacity', String(utils.round(rings[i]!.o, 2)));
      });
    },
  });

  if (!preview) {
    scene.picks.forEach((b, i) => b.addEventListener('click', () => pick(i), { signal }));
    pick(0);
  } else {
    Object.assign(look, SPECIES[Math.floor(Math.random() * SPECIES.length)]!.look);
  }

  const ro = new ResizeObserver(fit);
  ro.observe(el);

  return () => {
    timer.revert();
    pointer.destroy();
    ro.disconnect();
    morph?.cancel();
    pulseAnim?.cancel();
    ringAnims.forEach(a => a?.cancel());
    ringAnims = [];
    for (const l of links) l.revert();
    scope.revert();
    scene.stage.remove();
  };
};

export default mount;
