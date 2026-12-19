// Starfall's spark as a SpriteGPULayer member: Linear x and y, Stepped alpha
import type { Spark } from './storm.ts';

/** A member animation as Phaser's `SpriteGPULayer.addMember` takes it (MemberAnimation). */
export interface Anim {
  base: number;
  amplitude: number;
  duration: number;
  delay: number;
  ease: 'Linear' | 'Stepped';
  loop: boolean;
  yoyo: boolean;
}

/** What `addMember` is given for one spark (Phaser-free: the world scene passes it straight in). */
export interface MemberData {
  x: Anim;
  y: Anim;
  alpha: Anim;
  creationTime: number;
  frame: string;
  scaleX: number;
  scaleY: number;
}

/**
 * The alpha switch. A Linear alpha would keep growing after the spawn (the shader never clamps
 * it), so alpha is a Stepped animation (non-loop, amplitude 0.999, delay 0) on one very long
 * period. The shader's delay cannot be negative, so the member's creationTime is shifted back by
 * half a period instead: its animation time (t - creationTime) / period is 0.5 at the spawn,
 * below 0.5 (alpha 0, drawn as nothing) before it and from 0.5 up (alpha 0.999) after it, for
 * half a period either side, longer than the storm. The shift is shared by x and y, whose bases
 * are moved back by velocity * half a period to compensate.
 */
export const ALPHA_PERIOD = 300_000;

/** Spark `s` as the layer member that draws it; `scale` is the frame's display scale. */
export function memberOf(s: Spark, scale: number): MemberData {
  const half = ALPHA_PERIOD / 2;
  const move = (base: number, amplitude: number): Anim => ({
    // base + amplitude * ((t - (c - half)) / dur) = spawn point + amplitude * ((t - c) / dur).
    base: base - (amplitude / s.dur) * half,
    amplitude,
    duration: s.dur,
    delay: 0,
    ease: 'Linear',
    loop: false,
    yoyo: false,
  });
  return {
    x: move(s.x, s.ax),
    y: move(s.y, s.ay),
    alpha: { base: 0, amplitude: 0.999, duration: ALPHA_PERIOD, delay: 0, ease: 'Stepped', loop: false, yoyo: false },
    creationTime: s.c - half,
    frame: `s${s.frame}`,
    scaleX: scale * s.size,
    scaleY: scale * s.size,
  };
}
