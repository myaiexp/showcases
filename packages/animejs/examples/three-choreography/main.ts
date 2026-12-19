// Three Choreography: one InstancedMesh moves between five formations on staggered anime.js timelines
import { animate, createAnimatable, createScope, createTimeline, createTimer, stagger, utils } from 'animejs';
import type { Mount } from '@/types.ts';
import { FORMATIONS, layout } from './formations.ts';
import { attachInput } from './input.ts';
import { createRipples } from './ripple.ts';
import { buildScene } from './scene.ts';
import './style.css';

type Anim = { cancel: () => unknown };

const mount: Mount = (el, { preview, signal }) => {
  const side = preview ? 14 : 28; // instances per row: 196 in the card, 784 in the full view
  const poseSets = FORMATIONS.map((f) => layout(f, side));
  const first = FORMATIONS[0]!.look;

  // State the animations drive: the camera rig, the whole-mesh spin and the drag orbit
  const rig = { cx: 0, cy: 0, cz: 0, tx: 0, ty: 0, tz: 0, fit: 1 };
  const spin = { speed: 0, angle: 0 };
  const orbit = { yaw: 0, pitch: 0 };
  const fog = { near: first.fog[0], far: first.fog[1] }; // tweened; scaled with the camera distance each frame
  const setRig = (l: typeof first): void => {
    [rig.cx, rig.cy, rig.cz] = l.camera;
    [rig.tx, rig.ty, rig.tz] = l.target;
    rig.fit = l.fit;
  };
  setRig(first);

  let last = performance.now();
  const onFrame = (): void => {
    const now = performance.now();
    spin.angle += spin.speed * Math.min(0.05, (now - last) / 1000);
    last = now;
    s.mesh.rotation.y = (spin.angle * Math.PI) / 180;
    // The camera orbits its target at the rig's distance, backing off a little on a narrow screen
    const { camera } = s.stage;
    const dx = rig.cx - rig.tx;
    const dy = rig.cy - rig.ty;
    const dz = rig.cz - rig.tz;
    // On a narrow screen the camera backs off, and the fog backs off with it so the tiles stay as bright
    const back = 1 + (Math.max(1, 1.25 / camera.aspect) - 1) * rig.fit;
    s.fog.near = fog.near * back;
    s.fog.far = fog.far * back;
    const dist = Math.hypot(dx, dy, dz) * back * (preview ? 1.22 : 1);
    const th = Math.atan2(dx, dz) + orbit.yaw + Math.sin(now / 4300) * 0.07;
    const ph = Math.asin(dy / Math.hypot(dx, dy, dz)) + orbit.pitch + Math.sin(now / 5700) * 0.02;
    camera.position.set(
      rig.tx + dist * Math.cos(ph) * Math.sin(th),
      rig.ty + dist * Math.sin(ph),
      rig.tz + dist * Math.cos(ph) * Math.cos(th),
    );
    camera.lookAt(rig.tx, rig.ty, rig.tz);
  };
  const s = buildScene(el, preview, side * side, onFrame);

  // The HUD: formation name and caption, plus the buttons in the full view
  const hud = document.createElement('div');
  hud.className = preview ? 'hud preview' : 'hud';
  hud.innerHTML = `<div class="title"><span class="kicker"></span><h2 class="name"></h2><p class="caption"></p></div>`;
  const $name = hud.querySelector<HTMLElement>('.name')!;
  const $caption = hud.querySelector<HTMLElement>('.caption')!;
  hud.querySelector<HTMLElement>('.kicker')!.textContent = `${side * side} tiles, one InstancedMesh`;
  const buttons = preview ? [] : FORMATIONS.map((f, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pick';
    b.textContent = f.name;
    b.addEventListener('click', () => go(i), { signal });
    return b;
  });
  if (!preview) {
    const nav = document.createElement('div');
    nav.className = 'nav';
    nav.setAttribute('role', 'group');
    nav.setAttribute('aria-label', 'Formations');
    nav.append(...buttons);
    hud.append(nav);
  }
  s.stage.wrap.after(hud);
  const priorTabIndex = el.getAttribute('tabindex');
  if (!preview) {
    el.tabIndex = 0;
    el.setAttribute('aria-label', 'Three.js formations. Arrow keys change formation, drag to orbit.');
  }

  const ripples = createRipples({
    surface: s.stage.wrap,
    camera: s.stage.camera,
    mesh: s.mesh,
    instances: s.instances,
  });

  let current = 0;
  const active: Anim[] = []; // the running transition and its breathing loop; cancelled on every change
  let hudAnim: Anim | null = null;
  const scope = createScope({ root: el });
  let orbitSmooth: { yaw: (v: number) => unknown; pitch: (v: number) => unknown } | null = null;

  // The rotation each instance last aimed at (rx, ry, rz per tile): a new angle is unwrapped to the
  // equivalent one nearest it, so no tile ever turns more than half a revolution on an axis.
  const lastRot = new Float32Array(side * side * 3);
  const unwrapRot = (poses: ReturnType<typeof layout>): void => {
    poses.forEach((p, i) => {
      (['rx', 'ry', 'rz'] as const).forEach((k, a) => {
        const prev = lastRot[i * 3 + a]!;
        p[k] += Math.round((prev - p[k]) / 360) * 360;
        lastRot[i * 3 + a] = p[k];
      });
    });
  };

  /** Write a formation straight in, with no animation. */
  const place = (index: number): void => {
    const poses = poseSets[index]!;
    unwrapRot(poses);
    utils.set(s.instances, {
      x: (_?: unknown, i = 0) => poses[i]!.x, y: (_?: unknown, i = 0) => poses[i]!.y, z: (_?: unknown, i = 0) => poses[i]!.z,
      scaleX: (_?: unknown, i = 0) => poses[i]!.sx, scaleY: (_?: unknown, i = 0) => poses[i]!.sy, scaleZ: (_?: unknown, i = 0) => poses[i]!.sz,
      rotateX: (_?: unknown, i = 0) => poses[i]!.rx, rotateY: (_?: unknown, i = 0) => poses[i]!.ry, rotateZ: (_?: unknown, i = 0) => poses[i]!.rz,
      color: (_?: unknown, i = 0) => poses[i]!.color,
    });
    utils.set(el, { '--accent': FORMATIONS[index]!.look.a, '--accent-2': FORMATIONS[index]!.look.b });
  };

  /** Move every instance, the camera and the whole tone to formation `index` on one timeline. */
  const go = (index: number): void => {
    current = (index + FORMATIONS.length) % FORMATIONS.length;
    const f = FORMATIONS[current]!;
    const { look } = f;
    const poses = poseSets[current]!;
    unwrapRot(poses);
    const per = (pick: (p: (typeof poses)[number]) => number) => (_?: unknown, i = 0) => pick(poses[i]!);
    // Instances leave in the formation's own order: its d value, spread over a second or so
    const wait = (_?: unknown, i = 0): number => poses[i]!.d * 1100;

    active.forEach((a) => a.cancel());
    active.length = 0;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === current)));
    $name.textContent = f.name;
    $caption.textContent = f.caption;
    hudAnim?.cancel();
    hudAnim = animate([$name, $caption], {
      opacity: [0, 1], translateY: [12, 0], delay: stagger(90), duration: 800, ease: 'outCubic',
    });

    const tl = createTimeline({
      defaults: { ease: 'inOutCubic' },
      onComplete: () => {
        if (!look.breath) return;
        // The grid breathes: a wave leaves the centre and the tiles rise and fall for ever
        active.push(animate(s.instances, {
          y: [per((p) => p.y), per((p) => p.y + look.breath)],
          delay: stagger(1500 / side, { grid: [side, side], from: 'center' }),
          duration: 1900, ease: 'inOutSine', alternate: true, loop: true,
        }));
      },
    })
      .add(s.instances, {
        x: per((p) => p.x), y: per((p) => p.y), z: per((p) => p.z),
        scaleX: { to: per((p) => p.sx), ease: 'outBack', duration: 1300 },
        scaleY: { to: per((p) => p.sy), ease: 'outBack', duration: 1300 },
        scaleZ: { to: per((p) => p.sz), ease: 'outBack', duration: 1300 },
        rotateX: per((p) => p.rx), rotateY: per((p) => p.ry), rotateZ: per((p) => p.rz),
        delay: wait, duration: 1700,
      }, 0)
      // Colour ripples out from the middle of the order, independent of the movement
      .add(s.instances, {
        color: (_?: unknown, i = 0) => poses[i]!.color,
        delay: stagger([0, 1000], { grid: [side, side], from: 'center' }), duration: 1500, ease: 'inOutQuad',
      }, 0)
      // The world: background, fog, material glow, rim light, both lights, the CSS accent
      .add(s.stage.scene, { background: look.bg }, 0)
      .add(s.fog, { color: look.bg, duration: 2400, ease: 'inOutQuad' }, 0)
      .add(fog, { near: look.fog[0], far: look.fog[1], duration: 2400, ease: 'inOutQuad' }, 0)
      .add(s.material, { emissive: look.glow, uRimColor: look.rim, duration: 2000, ease: 'inOutQuad' } as never, 0)
      .add(s.sky, { color: look.sky, groundColor: look.bg, duration: 2000, ease: 'inOutQuad' }, 0)
      .add(s.key, { color: look.key, duration: 2000, ease: 'inOutQuad' }, 0)
      .add(el, { '--accent': look.a, '--accent-2': look.b, duration: 1600, ease: 'inOutQuad' }, 0)
      // The camera glides on its own timeline position, slower than the tiles
      .add(rig, {
        cx: look.camera[0], cy: look.camera[1], cz: look.camera[2],
        tx: look.target[0], ty: look.target[1], tz: look.target[2], fit: look.fit,
        duration: 2800, ease: 'inOutQuart',
      }, 0)
      .add(spin, { speed: look.spin, duration: 2400, ease: 'inOutQuad' }, 0);
    active.push(tl);
  };

  scope.add(() => {
    place(0);
    go(0);
    // Dragging sets orbit targets; the animatable eases the camera toward them and back on release
    orbitSmooth = createAnimatable(orbit, { yaw: 900, pitch: 900, ease: 'outQuart' }) as never;
    if (preview) {
      // No input in a card: step to the next formation every few seconds
      createTimer({ duration: 4400, loop: true, onLoop: () => go(current + 1) });
    }
  });

  if (!preview) {
    attachInput({
      root: el, surface: s.stage.wrap, signal, count: FORMATIONS.length,
      onPoint: ripples.at,
      onOrbit: (yaw, pitch) => { orbitSmooth?.yaw(yaw); orbitSmooth?.pitch(pitch); },
      onStep: (dir) => go(current + dir),
      onJump: go,
    });
  }

  return () => {
    scope.revert();
    active.forEach((a) => a.cancel());
    active.length = 0;
    hudAnim?.cancel();
    ripples.destroy();
    s.stage.destroy();
    hud.remove();
    if (priorTabIndex === null) el.removeAttribute('tabindex');
    el.removeAttribute('aria-label');
  };
};

export default mount;
