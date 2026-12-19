// Robot Puppet: Moxie, an SVG robot with an idle layer, five emotes, a pointer-following gaze and a typed speech bubble
import { gsap } from 'gsap';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { createControls, type Controls } from './controls.ts';
import { buildEmote, EMOTES, type EmoteName } from './emotes.ts';
import { createFace, type Face } from './face.ts';
import { setPivots, startIdle } from './idle.ts';
import { makeKit, setNeutral, type Kit } from './pose.ts';
import { buildRig } from './rig.ts';
import { buildBackdrop } from './scene.ts';
import './style.css';

const mount: Mount = (el, { preview, signal }) => {
  const stage = document.createElement('div');
  stage.className = 'stage';
  const scene = document.createElement('div');
  scene.className = 'scene';
  const floor = document.createElement('div');
  floor.className = 'floor';
  buildBackdrop(scene);
  scene.append(floor);
  const rig = buildRig(scene);
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.setAttribute('aria-hidden', 'true');
  const announce = document.createElement('div');
  announce.className = 'sr';
  announce.setAttribute('aria-live', 'polite');
  scene.append(bubble, announce);
  stage.append(scene);
  el.append(stage);

  // Emotes, their bubble lines and the preview loop are per-input: created outside the context and tracked
  const live = createLive();
  let face!: Face;
  let kit!: Kit;
  const ctx = gsap.context(() => {
    setPivots(rig);
    setNeutral(rig);
    face = createFace(rig, bubble, announce, live);
    kit = makeKit(rig, face);
    startIdle(rig);
  }, el);

  let current: gsap.core.Timeline | null = null;
  let controls: Controls | null = null;
  const play = (name: EmoteName): void => {
    current?.kill();
    const master = buildEmote(name, kit);
    current = live.add(master);
    controls?.setActive(name);
    master.eventCallback('onComplete', () => controls?.setActive(null));
  };

  // Bubble position and size follow the robot's scale on screen
  const layout = (): void => {
    const w = scene.clientWidth || 560;
    const h = scene.clientHeight || 320;
    const boxH = h * 0.96;
    const s = Math.min(w / 400, boxH / 420);
    const left = Math.min(w / 2 + 96 * s, w - 8 - 96);
    scene.style.setProperty('--bx', `${Math.max(8, left)}px`);
    scene.style.setProperty('--by', `${boxH - 420 * s + 34 * s}px`);
    scene.style.setProperty('--bw', `${Math.max(60, w - Math.max(8, left) - 8)}px`);
    scene.style.setProperty('--bf', `${Math.max(11, Math.min(17, 26 * s))}px`);
    controls?.setCompact(w < 560);
  };
  const ro = new ResizeObserver(layout);
  ro.observe(el);

  if (preview) {
    layout();
    // One repeating timeline made outside the context (its callbacks start the emotes) and tracked by live
    const loop = gsap.timeline({ repeat: -1, delay: 0.6 });
    const order: EmoteName[] = ['wave', 'jump', 'dance', 'think', 'sleep'];
    let at = 0;
    order.forEach((name, i) => {
      // Each slot is the emote's own length (measured from a throwaway build) plus a breath
      const probe = buildEmote(name, kit);
      const slot = probe.duration() + 0.5;
      probe.kill();
      loop.call(() => play(name), [], at);
      loop.call(() => face.wander(i % 2 ? 0.7 : -0.7, i % 3 ? -0.2 : 0.4), [], at + 0.9);
      loop.call(() => face.wander(i % 2 ? -0.5 : 0.6, 0.3), [], at + 2.3);
      at += slot;
    });
    loop.to({}, { duration: 0.01 }, at);
    live.add(loop);
  } else {
    controls = createControls(stage, play, signal);
    layout();
    const on = (t: EventTarget, type: string, fn: (e: PointerEvent) => void): void => t.addEventListener(type, fn as EventListener, { signal });
    // The gaze follows the pointer across the stage (touch drags too) and centres when it leaves
    on(scene, 'pointermove', (e) => face.follow(e.clientX, e.clientY));
    on(scene, 'pointerdown', (e) => face.follow(e.clientX, e.clientY));
    on(scene, 'pointerleave', () => face.rest());
    on(scene, 'pointercancel', () => face.rest());
    on(rig.root, 'pointerdown', () => play('tickle'));
    el.tabIndex = 0;
    el.setAttribute('role', 'group');
    el.style.outline = 'none';
    el.setAttribute('aria-label', 'Robot puppet: keys 1 to 5 play the emotes, T tickles');
    on(el, 'pointerdown', () => el.focus({ preventScroll: true }));
    el.addEventListener(
      'keydown',
      (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const hit = EMOTES.find((m) => m.key.toLowerCase() === e.key.toLowerCase());
        if (!hit) return;
        e.preventDefault();
        play(hit.name);
      },
      { signal },
    );
  }

  return () => {
    live.kill();
    ctx.revert();
    ro.disconnect();
    el.removeAttribute('tabindex');
    el.removeAttribute('aria-label');
    el.removeAttribute('role');
    el.style.outline = '';
    stage.remove();
  };
};

export default mount;
