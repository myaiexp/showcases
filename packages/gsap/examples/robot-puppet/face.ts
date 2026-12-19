// Robot Puppet: the face's behaviour, pupils that follow the pointer by quickTo and a speech bubble typed by TextPlugin
import { gsap } from 'gsap';
import { TextPlugin } from 'gsap/TextPlugin';
import type { Live } from '../../shared/live.ts';
import { MOUTH, type Mood } from './mouths.ts';
import type { Rig } from './rig.ts';

gsap.registerPlugin(TextPlugin);

const REACH_X = 5.5;
const REACH_Y = 5;

export interface Face {
  /** Types a line in the bubble, replacing whatever it was saying. */
  say(text: string): void;
  /** The mouth tween for one expression, to place in a timeline. */
  mouth(mood: Mood, duration?: number): gsap.TweenVars;
  /** Pupils follow a screen point; call from pointer events. */
  follow(clientX: number, clientY: number): void;
  /** Pupils return to the centre (the pointer left). */
  rest(): void;
  /** An emote looks somewhere for a moment (-1..1 on each axis). */
  glance(nx: number, ny: number): void;
  /** Back to wherever the pointer had them. */
  unglance(): void;
  /** Eyes drift to a point on their own (the preview). */
  wander(nx: number, ny: number): void;
}

/** Call inside the context: the four quickTo tweens are long-lived and made once. */
export function createFace(rig: Rig, bubble: HTMLElement, announce: HTMLElement, live: Live): Face {
  const opts = { duration: 0.28, ease: 'power3' };
  const xTo = rig.pupils.map((p) => gsap.quickTo(p, 'x', opts));
  const yTo = rig.pupils.map((p) => gsap.quickTo(p, 'y', opts));
  let aimX = 0;
  let aimY = 0;
  const look = (nx: number, ny: number): void => {
    for (const f of xTo) f(nx * REACH_X);
    for (const f of yTo) f(ny * REACH_Y);
  };
  let sayTl: gsap.core.Timeline | null = null;

  return {
    say(text) {
      sayTl?.kill();
      bubble.textContent = '';
      // The typed bubble is aria-hidden; the whole line is set once on the live region
      announce.textContent = text;
      gsap.set(bubble, { autoAlpha: 1, scale: 0.6, transformOrigin: '0% 100%' });
      // Root timeline, made in a callback outside the context: tracked here, one at a time
      sayTl = live.add(
        gsap
          .timeline()
          .to(bubble, { scale: 1, duration: 0.3, ease: 'back.out(2.4)' }, 0)
          .to(bubble, { text: { value: text }, duration: Math.max(0.35, text.length * 0.055), ease: 'none' }, 0.12)
          .to(bubble, { autoAlpha: 0, duration: 0.4 }, '>+1.2'),
      );
    },
    mouth: (mood, duration = 0.3) => ({ morphSVG: { shape: MOUTH[mood] }, duration, ease: 'power2.inOut' }),
    follow(cx, cy) {
      const r = rig.screen.getBoundingClientRect();
      const dx = (cx - (r.left + r.width / 2)) / (r.width * 1.3);
      const dy = (cy - (r.top + r.height / 2)) / (r.height * 1.6);
      aimX = gsap.utils.clamp(-1, 1, dx);
      aimY = gsap.utils.clamp(-1, 1, dy);
      look(aimX, aimY);
    },
    rest() {
      aimX = 0;
      aimY = 0;
      look(0, 0);
    },
    glance: look,
    unglance: () => look(aimX, aimY),
    wander: (nx, ny) => {
      aimX = nx;
      aimY = ny;
      look(nx, ny);
    },
  };
}
