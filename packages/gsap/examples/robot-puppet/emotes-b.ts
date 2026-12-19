// Robot Puppet: the Dance, Sleep, Think and Tickle emotes
import { gsap } from 'gsap';
import { MOUTH } from './mouths.ts';
import { type Kit, hold } from './pose.ts';

/** One bar repeated four times; the limbs are staggered inside it and the head bobs on its own keyframes. */
export function dance(kit: Kit): gsap.core.Timeline {
  const { rig, face } = kit;
  const t = gsap.timeline();
  const bar = gsap.timeline({ repeat: 3 });
  const swing = [-112, 16, 112, -16];
  bar.to([rig.upperR, rig.legL, rig.upperL, rig.legR], {
    rotation: (i: number) => swing[i] ?? 0,
    duration: 0.3,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: 1,
    stagger: 0.08,
  }, 0);
  bar.to([rig.lowerL, rig.lowerR], { rotation: (i: number) => (i ? 34 : -34), duration: 0.3, ease: 'sine.inOut', yoyo: true, repeat: 1, stagger: 0.12 }, 0);
  bar.to(rig.head, {
    keyframes: { '25%': { rotation: 9, y: -4 }, '75%': { rotation: -9, y: -4 }, '100%': { rotation: 0, y: 0 }, easeEach: 'sine.inOut' },
    duration: 0.84,
  }, 0);
  bar.to(rig.root, { y: -12, duration: 0.21, ease: 'power1.out', yoyo: true, repeat: 3 }, 0);
  bar.to(rig.root, { rotation: 4, duration: 0.42, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0);
  bar.to(rig.shadow, { scale: 0.86, opacity: 0.72, duration: 0.21, yoyo: true, repeat: 3 }, 0);
  bar.to(rig.chest, { scale: 1.3, duration: 0.21, yoyo: true, repeat: 3 }, 0);
  t.add(bar, 0);
  t.to(rig.mouth, face.mouth('smile', 0.2), 0.1);
  t.to(rig.mouth, { morphSVG: { shape: MOUTH.o }, duration: 0.2, yoyo: true, repeat: 5 }, 0.5);
  t.call(face.say, ['La la la!'], 0.2);
  return t;
}

/** Eyes close, the body slumps, three pooled Z letters float up along MotionPath curves. */
export function sleep(kit: Kit): gsap.core.Timeline {
  const { rig, face } = kit;
  const t = gsap.timeline();
  t.to(rig.lids, { scaleY: 0.08, duration: 0.5, ease: 'power2.in' }, 0.1);
  t.to(rig.head, {
    keyframes: [{ rotation: -4, y: -2, duration: 0.25 }, { rotation: 13, y: 8, duration: 0.7, ease: 'power2.in' }],
  }, 0);
  t.to(rig.root, { scaleY: 0.95, scaleX: 1.02, duration: 0.9, ease: 'power2.inOut' }, 0.2);
  t.to(rig.upperL, { rotation: 15, duration: 0.8 }, 0.2);
  t.to(rig.upperR, { rotation: -15, duration: 0.8 }, 0.2);
  t.to(rig.antKick, { rotation: 26, duration: 0.9, ease: 'power2.out' }, 0.2);
  t.to(rig.chest, { opacity: 0.35, duration: 0.8 }, 0.2);
  t.to(rig.mouth, face.mouth('neutral', 0.3), 0.1);
  // Snoring: the mouth swells into an "o" and back, three times
  t.to(rig.mouth, { morphSVG: { shape: 'M0 -6 C4 -6 6 -3 6 0 C6 4 4 6 0 6 C-4 6 -6 4 -6 0 C-6 -3 -4 -6 0 -6 Z' }, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 0.9);
  t.call(face.say, ['Zzz…'], 0.5);
  const paths = [
    'M140 98 C108 90 124 60 94 44',
    'M132 90 C98 76 116 46 80 26',
    'M144 100 C112 100 134 72 112 52',
  ];
  rig.zees.forEach((z, i) => {
    const at = 0.8 + i * 0.4;
    t.to(z, { motionPath: { path: paths[i] ?? '' }, duration: 1.2, ease: 'sine.out', repeat: 1 }, at);
    t.to(z, {
      keyframes: { '25%': { opacity: 1, scale: 1 }, '70%': { opacity: 0.9 }, '100%': { opacity: 0, scale: 1.35 }, easeEach: 'none' },
      duration: 1.2,
      repeat: 1,
    }, at);
  });
  t.set(rig.zees, { scale: 0.5 }, 0);
  hold(t, 0.1);
  return t;
}

/** Head tilt, a hand to the chin, eyes up and to the side, and a thought cloud of three bobbing dots. */
export function think(kit: Kit): gsap.core.Timeline {
  const { rig, face } = kit;
  const t = gsap.timeline();
  t.to(rig.head, { rotation: -9, y: -2, duration: 0.5, ease: 'power2.out' }, 0);
  t.to(rig.upperR, { rotation: -70, duration: 0.6, ease: 'power2.inOut' }, 0.1);
  t.to(rig.lowerR, { rotation: -130, duration: 0.6, ease: 'power2.inOut' }, 0.1);
  t.to(rig.lowerR, { keyframes: [-122, -134, -124, -132].map((rotation) => ({ rotation, duration: 0.3, ease: 'sine.inOut' })) }, 0.8);
  t.to(rig.lids, { scaleY: 0.82, duration: 0.3 }, 0.2);
  t.to(rig.mouth, face.mouth('frown'), 0.2);
  t.call(face.glance, [-0.9, -0.9], 0.3);
  t.call(face.glance, [0.8, -0.7], 1.7);
  t.to(rig.thought, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2.2)' }, 0.3);
  t.to(rig.dots, { y: -5, duration: 0.3, ease: 'sine.inOut', yoyo: true, repeat: 5, stagger: 0.14 }, 0.8);
  t.call(face.say, ['Hmm…'], 0.4);
  hold(t, 0.3);
  return t;
}

/** A quick giggle: a CustomWiggle shake, flapping arms, squinting eyes and a wavy mouth. */
export function tickle(kit: Kit, line: string): gsap.core.Timeline {
  const { rig, face } = kit;
  const t = gsap.timeline();
  t.to(rig.root, { rotation: 5, duration: 0.7, ease: kit.giggle }, 0);
  t.to(rig.root, { y: -7, duration: 0.14, ease: 'power1.out', yoyo: true, repeat: 3 }, 0);
  t.to(rig.head, { rotation: 7, duration: 0.7, ease: kit.giggle }, 0);
  t.to([rig.upperL, rig.upperR], { rotation: (i: number) => (i ? -48 : 48), duration: 0.14, yoyo: true, repeat: 3 }, 0);
  t.to(rig.lids, { scaleY: 0.28, duration: 0.1 }, 0);
  t.to(rig.mouth, face.mouth('wavy', 0.15), 0);
  t.to(rig.antKick, { rotation: 14, duration: 0.8, ease: kit.flick }, 0);
  t.call(face.say, [line], 0.02);
  hold(t, 0.1);
  return t;
}
