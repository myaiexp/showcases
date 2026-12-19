// The spin: an invisible x-dragged proxy with momentum turns the chair
import { drag, motionValue, styleEffect, transformValue, type MotionValue } from 'motion';
import { threeEffect } from 'motion/three';
import type { Live } from '../../shared/live.ts';
import { THREE } from '../../shared/three.ts';
import { angleOf, foldTurn, turnFor } from './logic.ts';

export interface Spin {
  /** The chair's resting yaw in degrees; the proxy's x is added on top while it is dragged. */
  turn: MotionValue<number>;
  /** Springs the resting yaw to `degrees` (a quarter-turn button, an arrow key, the card's script). */
  turnTo(degrees: number): void;
  turnBy(degrees: number): void;
  /** Arms the drag; call inside the piece's one scopeMotion. */
  gestures(): void;
}

/** `proxy` is null in a card, which has no input. */
export function createSpin(group: THREE.Object3D, proxy: HTMLElement | null, live: Live): Spin {
  const turn = motionValue(32);
  const x = motionValue(0);
  const yaw = transformValue(() => angleOf(turn.get(), x.get()));
  live.onDispose(() => yaw.destroy());
  // Motion writes the group's rotation (degrees) every frame from the one derived value.
  live.onDispose(threeEffect(group, { rotateY: yaw }));
  // Bind x before drag(), so the gesture moves our value and not a private one.
  if (proxy) live.onDispose(styleEffect(proxy, { x }));

  const fold = (): void => {
    turn.set(foldTurn(turn.get(), x.get()));
    x.set(0);
  };

  const turnTo = (degrees: number): void => {
    // A drag may still be coasting the proxy: stop it and fold its offset into the turn first, or the coast
    // would carry the chair past `degrees` after the spring lands.
    x.stop();
    fold();
    live.slot('chair:spin').animate(turn, turnFor(degrees, x.get()), { type: 'spring', visualDuration: 0.9, bounce: 0.2 });
  };

  return {
    turn,
    turnTo,
    turnBy: (d) => turnTo(angleOf(turn.get(), x.get()) + d),
    gestures() {
      if (!proxy) return;
      drag(proxy, {
        axis: 'x',
        // Unconstrained: a flick coasts on its own and decays, and the proxy is wide enough to stay under the finger.
        transition: { power: 0.6, timeConstant: 600 },
        // Taking the slot stops the running turn spring: live stops a slot's last animation when the next starts.
        // (The new one, to the current value, is itself skipped by Motion; it only has to occupy the slot.)
        onStart: () => live.slot('chair:spin').animate(turn, turn.get(), { duration: 0 }),
        onEnd: (_e, info) => {
          if (Math.abs(info.velocity.x) < 40) fold();
        },
        onTransitionEnd: fold,
      });
    },
  };
}
