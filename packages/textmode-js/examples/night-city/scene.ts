// Night city scene: one frame of lights, ground, towers and cars
import type { Textmodifier, TextmodeShader, TextmodeUniformValue } from 'textmode.js';
import { BLOCK_HALF, LOT, LOTS, PITCH, STREET_LINES, carPosition, type City, type Tower } from './city.ts';
import type { V3 } from './views.ts';

/** The colour the facade shader fades toward with distance: the sky's horizon. */
export const HORIZON: V3 = [15, 20, 44];

const AMBIENT: V3 = [58, 64, 108];
const FALLOFF: V3 = [1, 0.02, 0.0022];
const MOON = { col: [150, 176, 255] as V3, pos: [-36, -64, -30] as V3 };
/** Headlight colours of the four cars that carry a point light (the library allows five lights, the moon is one). */
const HEADLIGHTS: V3[] = [
  [255, 206, 120],
  [255, 96, 176],
  [96, 224, 255],
  [255, 150, 70],
];

export interface SceneEnv {
  t: Textmodifier;
  shader: TextmodeShader;
  /** Glyph colour entries from the font, in FACADE_GLYPHS order. */
  glyphs: number[][];
  city: City;
  secs: number;
  hour: number;
  eye: V3;
}

const scaled = (c: V3, k: number): V3 => [c[0] * k, c[1] * k, c[2] * k];

function towerUniforms(tw: Tower, kind: number, cx: number, cz: number, w: number, d: number): Record<string, TextmodeUniformValue> {
  return { u_id: tw.id, u_kind: kind, u_center: [cx, cz], u_half: [w / 2, d / 2] };
}

/** One box or cylinder of a tower, standing on `base` (positive up) with the facade shader. */
function block(t: Textmodifier, base: number, height: number, cx: number, cz: number, shape: () => void): void {
  t.push();
  t.translate(cx, -(base + height / 2), cz);
  shape();
  t.pop();
}

export function drawScene(env: SceneEnv): void {
  const { t, shader, city, secs } = env;
  const carLights = city.cars.slice(0, HEADLIGHTS.length).map((car) => carPosition(car, secs));

  // The moon is one of the five point lights; four cars carry the rest.
  t.ambientLight(AMBIENT[0], AMBIENT[1], AMBIENT[2]);
  t.lightFalloff(FALLOFF[0], FALLOFF[1], FALLOFF[2]);
  t.pointLight(MOON.col[0], MOON.col[1], MOON.col[2], MOON.pos[0], MOON.pos[1], MOON.pos[2]);
  carLights.forEach((p, i) => t.pointLight(HEADLIGHTS[i]![0], HEADLIGHTS[i]![1], HEADLIGHTS[i]![2], p.x, -2.2, p.z));

  // Towers: the facade shader lights them from the same lights, with the same falloff.
  t.shader(shader);
  const lights = [MOON.pos, ...carLights.map((p): V3 => [p.x, -2.2, p.z])];
  // textmode clamps a light colour to 255, so the shader's headlights are boosted to reach further.
  const colours = [scaled(MOON.col, 1 / 255), ...HEADLIGHTS.map((c) => scaled(c, 2.2 / 255))];
  t.setUniforms({
    u_glyphs: env.glyphs,
    u_eye: env.eye,
    u_fog: scaled(HORIZON, 1 / 255),
    u_fogK: 0.0045,
    u_hour: env.hour,
    u_time: secs,
    u_ambient: scaled(AMBIENT, 1 / 255),
    u_fall: FALLOFF,
    u_lightN: lights.length,
    u_lightPos: lights,
    u_lightCol: colours,
  });
  // Streets, pavements and lane lines are thin boxes drawn by the same shader (kinds 3 to 5), so the
  // headlight pools lie on them. A flat rect drew nothing here, and the built-in lights shade by a normal
  // that faces away from the camera, so they are used for the cars below.
  const flat = (kind: number, x: number, y: number, z: number, w: number, h: number, d: number): void => {
    t.setUniforms({ u_kind: kind, u_id: 0, u_center: [x, z], u_half: [w / 2, d / 2] });
    t.push();
    t.translate(x, y, z);
    t.box(w, h, d);
    t.pop();
  };
  flat(3, 0, 0.3, 0, BLOCK_HALF * 2, 0.6, BLOCK_HALF * 2);
  for (let j = 0; j < LOTS; j++) {
    for (let i = 0; i < LOTS; i++) {
      flat(4, (i - (LOTS - 1) / 2) * PITCH, -0.1, (j - (LOTS - 1) / 2) * PITCH, LOT + 0.8, 0.4, LOT + 0.8);
    }
  }
  for (const line of STREET_LINES) {
    flat(5, line, -0.05, 0, 0.45, 0.15, BLOCK_HALF * 2);
    flat(5, 0, -0.05, line, BLOCK_HALF * 2, 0.15, 0.45);
  }
  for (const tw of city.towers) {
    t.setUniforms(towerUniforms(tw, 0, tw.cx, tw.cz, tw.w, tw.d));
    block(t, 0, tw.bodyH, tw.cx, tw.cz, () => t.box(tw.w, tw.bodyH, tw.d));
    const top = tw.tier ?? { cx: tw.cx, cz: tw.cz, w: tw.w, d: tw.d };
    if (tw.tier) {
      t.setUniforms(towerUniforms(tw, 1, top.cx, top.cz, top.w, top.d));
      block(t, tw.bodyH, tw.h - tw.bodyH, top.cx, top.cz, () => t.box(top.w, tw.h - tw.bodyH, top.d));
    }
    if (tw.cap === 'cylinder') {
      const r = Math.min(top.w, top.d) * 0.32;
      t.setUniforms(towerUniforms(tw, 2, top.cx, top.cz, r * 2, r * 2));
      block(t, tw.h, tw.capH, top.cx, top.cz, () => t.cylinder(r, tw.capH));
    }
  }
  t.resetShader();

  // Masts and car bodies are shaded by the library's own lights; beacons and lamps glow on their own.
  for (const tw of city.towers) {
    if (tw.cap !== 'mast') continue;
    const top = tw.tier ?? tw;
    t.char('|');
    t.charColor(150, 160, 195);
    t.cellColor(40, 44, 62);
    block(t, tw.h, tw.capH, top.cx, top.cz, () => t.box(0.5, tw.capH, 0.5));
  }
  const carAt = (i: number, draw: (dir: number) => void): void => {
    const car = city.cars[i]!;
    const p = carPosition(car, secs);
    t.push();
    t.translate(p.x, -0.7, p.z);
    t.rotateY(car.axis === 'x' ? 90 : 0);
    draw(car.dir);
    t.pop();
  };
  city.cars.forEach((_, i) => {
    const c = HEADLIGHTS[i % HEADLIGHTS.length]!;
    carAt(i, () => {
      t.char('#');
      t.charColor(c[0], c[1], c[2]);
      t.cellColor(c[0] * 0.4, c[1] * 0.4, c[2] * 0.4);
      t.box(1.5, 1, 2.8);
    });
  });
  t.noLights();
  for (const tw of city.towers) {
    if (tw.cap !== 'mast' || (secs * 0.7 + tw.id * 0.37) % 1 > 0.35) continue;
    const top = tw.tier ?? tw;
    t.char('@');
    t.charColor(255, 60, 70);
    t.cellColor(150, 20, 40);
    block(t, tw.h + tw.capH, 0.9, top.cx, top.cz, () => t.box(0.9, 0.9, 0.9));
  }
  city.cars.forEach((_, i) => {
    carAt(i, (dir) => {
      t.char('=');
      t.charColor(255, 246, 214);
      t.cellColor(255, 240, 190);
      t.translate(0, -0.1, 1.5 * dir);
      t.box(1.3, 0.5, 0.5);
      t.charColor(255, 50, 60);
      t.cellColor(190, 20, 40);
      t.translate(0, 0, -3 * dir);
      t.box(1.3, 0.5, 0.4);
    });
  });
}
