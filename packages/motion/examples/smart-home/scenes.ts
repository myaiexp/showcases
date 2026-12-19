// Scene chips: one timeline sequence moves every device in every room, and a layout pill follows the choice
import type { AnimationSequence } from 'motion';
import type { Ctx } from './ctx.ts';
import { SCENES, sceneTargets, type SceneId } from './data.ts';
import { SCENE_ICONS } from './icons.ts';
import type { RoomValues } from './values.ts';

export interface Scenes {
  apply(id: SceneId): void;
  /** Stops a running scene: called when a hand takes a control. */
  stop(): void;
}

const SPRING = { type: 'spring', visualDuration: 0.5, bounce: 0.15 } as const;

/** One segment per device, rooms a beat apart; every target comes from `sceneTargets`. */
export function sceneSequence(id: SceneId, rooms: RoomValues[]): AnimationSequence {
  const seq: AnimationSequence = [];
  rooms.forEach((r, i) => {
    const t = sceneTargets(id, r.def.id);
    const at = i * 0.12;
    seq.push([r.level, t.light, { type: 'spring', visualDuration: 0.8, bounce: 0.12, at }]);
    seq.push([r.temp, t.temp, { duration: 1.1, ease: 'easeInOut', at }]);
    seq.push([r.open, t.open, { type: 'spring', visualDuration: 0.9, bounce: 0.1, at: at + 0.1 }]);
    if (r.locked !== t.locked) {
      r.locked = t.locked;
      seq.push([r.lock, t.locked ? 0 : 1, { type: 'spring', visualDuration: 0.45, bounce: 0.4, at: at + 0.6 }]);
    }
  });
  return seq;
}

/** Builds the chips into `parent`. `onApplied` runs after a scene started (labels that depend on it). */
export function buildScenes(parent: HTMLElement, rooms: RoomValues[], ctx: Ctx, onApplied: () => void): Scenes {
  const { live } = ctx;
  const nav = document.createElement('nav');
  nav.className = 'sh-chips';
  nav.setAttribute('aria-label', 'Scenes');
  nav.innerHTML = SCENES.map((s) => `<button class="sh-chip" type="button" data-scene="${s.id}">${SCENE_ICONS[s.id]}<span>${s.name}</span></button>`).join('');
  parent.append(nav);
  const chips = [...nav.querySelectorAll<HTMLElement>('.sh-chip')];

  const pillIn = (chip: HTMLElement): void => {
    nav.querySelector('.sh-pill')?.remove();
    const pill = document.createElement('i');
    pill.className = 'sh-pill';
    pill.setAttribute('data-layout-id', 'pill');
    chip.prepend(pill);
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  };

  // r.locked flips when the sequence is built, but the padlock moves later in it: when a scene is
  // interrupted, put every padlock where its flag says, so the two never disagree.
  const settleLocks = (): void => {
    for (const r of rooms) r.lock.jump(r.locked ? 0 : 1);
  };

  let sceneName: SceneId | undefined;
  let controls: { stop(): void } | undefined;
  const scenes: Scenes = {
    apply(id) {
      const chip = chips[SCENES.findIndex((s) => s.id === id)]!;
      if (id !== sceneName) {
        sceneName = id;
        // The pill is a shared element: removed here, added in the chosen chip, and Motion flies it across.
        live.slot('scene:pill').layout(nav, () => pillIn(chip), SPRING).shared('pill', SPRING);
      }
      // The whole scene is one timeline: every room's light, setpoint, blinds and door in one sequence.
      if (controls) settleLocks();
      controls = live.slot('scene').animate(sceneSequence(id, rooms));
      onApplied();
    },
    stop() {
      if (!controls) return;
      controls.stop();
      controls = undefined;
      settleLocks();
    },
  };
  if (!ctx.preview) {
    for (const chip of chips) {
      chip.addEventListener('click', () => scenes.apply(chip.dataset.scene as SceneId), { signal: ctx.signal });
    }
  }
  return scenes;
}
