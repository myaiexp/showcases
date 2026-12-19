// Morph Clock: the timer dial, a rotation Draggable with inertia, minute snap
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import type { Live } from '../../shared/live.ts';
import { MAX_MINUTES, MIN_MINUTES } from './watch.ts';

gsap.registerPlugin(Draggable, InertiaPlugin, DrawSVGPlugin);

const NS = 'http://www.w3.org/2000/svg';
const DEG = 360 / MAX_MINUTES;

export interface Dial {
  root: HTMLElement;
  /** Puts the hand and the arc at an angle with no tween (the running countdown). */
  show(deg: number): void;
  /** Turns the hand to a minute setting with a tween. */
  goTo(minutes: number): void;
  setReading(minutes: number): void;
  /** The hand can be dragged only while the timer is not counting. */
  setEnabled(on: boolean): void;
}

interface Opts {
  host: HTMLElement;
  live: Live;
  ctx: gsap.Context;
  minutes: number;
  onMinutes(m: number): void;
}

const polar = (r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
};

/** The fixed face: track, arc, minute ticks, numbers and the centre reading. */
function face(): { svg: SVGSVGElement; arc: SVGPathElement; min: SVGTextElement } {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'dial-face');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('aria-hidden', 'true');
  let ticks = '';
  for (let i = 0; i < MAX_MINUTES; i++) {
    const [x1, y1] = polar(i % 5 ? 93 : 90, i * DEG);
    const [x2, y2] = polar(97, i * DEG);
    ticks += `M${x1.toFixed(2)},${y1.toFixed(2)}L${x2.toFixed(2)},${y2.toFixed(2)}`;
  }
  let nums = '';
  for (let m = 10; m <= 60; m += 10) {
    const [x, y] = polar(66, m * DEG);
    nums += `<text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}">${m}</text>`;
  }
  const circle = 'M100,16A84,84 0 0 1 100,184A84,84 0 0 1 100,16';
  svg.innerHTML = `<circle class="dial-disc" cx="100" cy="100" r="99"/><path class="dial-ticks" d="${ticks}"/><path class="dial-track" d="${circle}"/><path class="dial-arc" d="${circle}"/><g class="dial-nums">${nums}</g><text class="dial-min" x="100" y="108" text-anchor="middle">5</text><text class="dial-unit" x="100" y="124" text-anchor="middle">min</text>`;
  return {
    svg,
    arc: svg.querySelector<SVGPathElement>('.dial-arc')!,
    min: svg.querySelector<SVGTextElement>('.dial-min')!,
  };
}

export function createDial({ host, live, ctx, minutes, onMinutes }: Opts): Dial {
  const root = document.createElement('div');
  root.className = 'dial';
  const f = face();
  const knob = document.createElement('div');
  knob.className = 'knob';
  knob.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="grip-halo" cx="100" cy="16" r="15"/><circle class="grip" cx="100" cy="16" r="9"/></svg>';
  root.append(f.svg, knob);
  host.append(root);

  let drag!: Draggable;
  let arc!: gsap.core.Tween;
  let setRot!: (deg: number) => void;
  let last = minutes;

  const snap = (v: number): number => Math.max(MIN_MINUTES * DEG, Math.min(360, Math.round(v / DEG) * DEG));
  const reading = (m: number): void => {
    f.min.textContent = String(m);
  };
  const sync = (): void => {
    arc.progress(drag.rotation / 360);
    const m = Math.round(drag.rotation / DEG);
    if (m === last) return;
    last = m;
    reading(m);
    onMinutes(m);
  };

  // Long-lived: the arc scrubber and the Draggable belong to the context
  ctx.add(() => {
    arc = gsap.fromTo(f.arc, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', ease: 'none', paused: true });
    gsap.set(knob, { rotation: minutes * DEG });
    arc.progress((minutes * DEG) / 360);
    setRot = gsap.quickSetter(knob, 'rotation', 'deg') as (deg: number) => void;
    drag = Draggable.create(knob, {
      type: 'rotation',
      inertia: true,
      minRotation: MIN_MINUTES * DEG,
      maxRotation: 360,
      snap,
      liveSnap: snap,
      onDrag: sync,
      onThrowUpdate: sync,
    })[0]!;
  });
  reading(minutes);

  return {
    root,
    show(deg) {
      setRot(deg);
      arc.progress(deg / 360);
    },
    goTo(m) {
      gsap.killTweensOf(knob);
      last = m;
      reading(m);
      live.add(
        gsap.to(knob, {
          rotation: m * DEG,
          duration: 0.6,
          ease: 'power3.out',
          onUpdate: () => {
            const r = Number(gsap.getProperty(knob, 'rotation'));
            arc.progress(r / 360);
            drag.update();
          },
        }),
      );
    },
    setReading: reading,
    setEnabled(on) {
      root.classList.toggle('is-locked', !on);
      if (on) {
        drag.enable();
        drag.update();
      } else {
        drag.disable();
      }
    },
  };
}
