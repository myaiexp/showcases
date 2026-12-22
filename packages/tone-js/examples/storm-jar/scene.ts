// Storm Jar scene state: pooled rain streaks, splashes and bolts, stepped by dt (no drawing, no Tone)
import { seededLcg } from '@/random.ts';
import { flicker, makeBolt, type Bolt } from './bolt.ts';
import { closeness, flashPower } from './weather.ts';

export const STREAKS = 150;
export const SPLASHES = 40;
export const BOLTS = 3;
export const GROUND_NEAR = 0.9;
export const GROUND_FAR = 0.75;

export interface Streak {
  u: number;
  v: number;
  z: number;
  speed: number;
}
export interface Splash {
  u: number;
  v: number;
  age: number;
  life: number;
}
export interface LiveBolt {
  bolt: Bolt;
  age: number;
  power: number;
  near: number;
}

/** Where on the jar's height a strike at closeness `near` lands. */
export const groundV = (near: number): number => GROUND_FAR + (GROUND_NEAR - GROUND_FAR) * near;

export interface Scene {
  streaks: Streak[];
  splashes: Splash[];
  bolts: (LiveBolt | null)[];
  /** Jar-wide light from the live bolts, 0..1. */
  flash: number;
  intensity: number;
  /** True once droplets arrive as events (a card's cues or the live audio); until then streaks splash themselves. */
  external: boolean;
  /** The jar's height over its width, so a bolt's jaggedness is drawn in true aspect. */
  aspect: number;
  strike(x: number, skyY: number): void;
  drop(x: number): void;
  reset(): void;
  update(dt: number, wind: number): void;
}

export function createScene(): Scene {
  const rand = seededLcg(7);
  const fresh = (randomV: boolean): Streak => {
    const z = 0.25 + 0.75 * Math.random();
    return { u: Math.random(), v: randomV ? 0.1 + 0.8 * Math.random() : 0.1, z, speed: 0.55 + 0.7 * z };
  };
  const streaks = Array.from({ length: STREAKS }, () => fresh(true));
  const splashes: Splash[] = Array.from({ length: SPLASHES }, () => ({ u: 0, v: 0, age: 1, life: 0.5 }));
  const bolts: (LiveBolt | null)[] = Array.from({ length: BOLTS }, () => null);
  let splashAt = 0;
  let boltAt = 0;
  let seed = 11;

  const scene: Scene = {
    streaks,
    splashes,
    bolts,
    flash: 0,
    intensity: 0.35,
    external: false,
    aspect: 1.1,
    strike(x, skyY) {
      const near = closeness(skyY);
      const a = scene.aspect;
      const from = { x: x + (rand() - 0.5) * 0.12, y: 0.1 * a };
      const to = { x, y: groundV(near) * a };
      bolts[boltAt++ % BOLTS] = { bolt: makeBolt(from, to, near > 0.3 ? 2 : 1, (seed += 977)), age: 0, power: flashPower(near), near };
    },
    drop(x) {
      const s = splashes[splashAt++ % SPLASHES]!;
      s.u = x;
      s.v = 0.78 + 0.12 * Math.random();
      s.age = 0;
      s.life = 0.55;
    },
    reset() {
      for (const s of splashes) s.age = s.life;
      bolts.fill(null);
      scene.flash = 0;
    },
    update(dt, wind) {
      const active = Math.round(STREAKS * Math.pow(scene.intensity, 0.8));
      for (let k = 0; k < active; k++) {
        const s = streaks[k]!;
        s.v += s.speed * dt;
        s.u += wind * 0.05 * s.z * dt;
        if (s.v >= GROUND_FAR + (GROUND_NEAR - GROUND_FAR) * s.z) {
          if (!scene.external && Math.random() < 0.5) scene.drop(s.u);
          Object.assign(s, fresh(false), { u: Math.random() * 1.2 - 0.1 });
        }
      }
      for (const s of splashes) if (s.age < s.life) s.age += dt;
      let f = 0;
      for (let k = 0; k < BOLTS; k++) {
        const b = bolts[k];
        if (!b) continue;
        b.age += dt;
        if (b.age > 0.9) bolts[k] = null;
        else f += b.power * flicker(b.age);
      }
      scene.flash = Math.min(1, f);
    },
  };
  return scene;
}
