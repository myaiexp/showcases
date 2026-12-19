// Pure code builders for the aurora shader, spruce band and ghost path

export type Level = 'quiet' | 'active' | 'storm';
export const LEVELS: readonly Level[] = ['quiet', 'active', 'storm'];

/** Where the lake meets the shore, as a fraction of the stage height from the bottom. */
export const HORIZON = 0.3;
/** How tall the spruce band stands above the shore, as a fraction of the stage height. */
export const TREE_BAND = 0.3;

interface Knobs {
  layers: number; // curtains stacked in the sky
  gain: number; // brightness of the curtains
  amp: number; // how far the fbm folds swing the curtains sideways
  speed: number; // drift and breathing rate
  lean: number; // how far the pointer leans the curtains
}

const KNOBS: Record<Level, Knobs> = {
  quiet: { layers: 2, gain: 0.8, amp: 0.3, speed: 0.55, lean: 0.5 },
  active: { layers: 3, gain: 1.0, amp: 0.55, speed: 1.0, lean: 1.0 },
  storm: { layers: 4, gain: 1.3, amp: 1.0, speed: 2.1, lean: 1.7 },
};

const f = (n: number): string => n.toFixed(3);

/** The whole sky as one doodle: grid, canvas content and the GLSL (aurora, stars, ridge, lake). */
export function skyCode(level: Level): string {
  const k = KNOBS[level];
  return `
    @grid: 1 / 100%;
    @content: @shaders(
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float s = 0., a = .5;
        for (int i = 0; i < 3; i++) { s += a * n(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; }
        return s * 1.14;
      }
      vec3 scene(vec2 uv, float asp, vec2 m, float t) {
        float H = ${f(HORIZON)};
        float sy = clamp((uv.y - H) / (1. - H), 0., 1.);
        vec2 q = vec2((uv.x - .5) * asp, sy);
        vec3 col = mix(vec3(.05, .17, .2), vec3(.02, .07, .14), smoothstep(0., .35, sy));
        col = mix(col, vec3(.008, .016, .05), smoothstep(.3, 1., sy));
        vec2 g = vec2(q.x * 1.25, sy) * 34.;
        vec2 id = floor(g), fr = fract(g);
        float r = h(id);
        vec2 jit = vec2(h(id + 3.1), h(id + 7.7)) * .6 + .2;
        float tw = .55 + .45 * sin(t * (1. + 3. * h(id + 1.3)) + r * 60.);
        float star = step(.93, r) * smoothstep(.12, 0., length(fr - jit)) * tw * smoothstep(.06, .3, sy);
        vec3 au = vec3(0.);
        for (int i = 0; i < ${k.layers}; i++) {
          float fi = float(i);
          float x = q.x * (1.1 + .35 * fi) + (m.x - .5) * ${f(k.lean)} * (sy + .15) + t * .03 * ${f(k.speed)} * (1. + .3 * fi);
          float w = fbm(vec2(x * .9 + fi * 5.3, t * .07 * ${f(k.speed)} + fi)) * 2. - 1.;
          float xx = x + w * ${f(k.amp)};
          float base = .2 + .05 * fi + .16 * fbm(vec2(xx * .8, fi * 3.1 + t * .05 * ${f(k.speed)})) + (m.y - .55) * .2;
          float d = sy - base;
          float body = smoothstep(-.015, .02, d) * exp(-max(d, 0.) * (4.8 - .7 * fi));
          float rays = .4 + .6 * n(vec2(xx * 22., sy * 1.6 - t * .15 * ${f(k.speed)}));
          float env = smoothstep(.25, .75, fbm(vec2(xx * .6 - t * .04 * ${f(k.speed)}, fi * 9.7)));
          float breathe = .7 + .3 * sin(t * .45 * ${f(k.speed)} + fi * 2.1 + w * 3.);
          float hot = 1. + .9 * exp(-pow((q.x - (m.x - .5) * asp) * 1.6, 2.));
          float ct = clamp(d / .6, 0., 1.);
          vec3 c = mix(vec3(.14, 1., .5), vec3(.5, .25, 1.), smoothstep(.15, .6, ct));
          c = mix(c, vec3(1., .3, .6), smoothstep(.55, 1., ct) * .6);
          c = mix(vec3(.55, 1., .4), c, smoothstep(0., .08, d));
          au += c * body * rays * env * breathe * hot * ${f(k.gain)} / (1. + .25 * fi);
        }
        au = 1. - exp(-au * 1.5);
        col += au * .95 + star * (1. - min(1., dot(au, vec3(1.)) * 1.5)) * vec3(.85, .92, 1.);
        float mh = .075 + .05 * sin(q.x * 3.1 + 1.) + .03 * sin(q.x * 7.3 + 2.) + .015 * sin(q.x * 17. + .5);
        float mask = smoothstep(mh + .004, mh - .004, sy);
        vec3 mc = vec3(.016, .034, .06) + au * .1 + vec3(.01, .03, .03) * smoothstep(0., mh, sy);
        mc += vec3(.35, .5, .6) * smoothstep(.018, 0., abs(sy - mh)) * .06 * (.4 + dot(au, vec3(.33)));
        return mix(col, mc, mask);
      }
      void main() {
        float H = ${f(HORIZON)};
        vec2 uv = gl_FragCoord.xy / u_resolution;
        float asp = u_resolution.x / u_resolution.y;
        float t = u_time;
        bool idle = u_mouse.x < 2. && u_mouse.y > u_resolution.y - 2.;
        vec2 m = idle ? vec2(.5, .55) : clamp(u_mouse / u_resolution, 0., 1.);
        vec3 col;
        if (uv.y >= H) {
          col = scene(uv, asp, m, t);
        } else {
          float dep = (H - uv.y) / H;
          float rip = sin(uv.y * 220. + t * 1.4 + n(vec2(uv.x * asp * 6., uv.y * 40.)) * 6.);
          vec2 ruv = vec2(uv.x + (n(vec2(uv.x * asp * 14., uv.y * 70. + t * .5)) - .5) * .012 * dep, 2. * H - uv.y + rip * .004 * dep);
          col = scene(ruv, asp, m, t) * vec3(.6, .78, .9);
          col = mix(col, vec3(.01, .04, .06), .25 + .4 * dep);
          col += vec3(.3, .6, .7) * pow(n(vec2(uv.x * asp * 40., uv.y * 160. + t * .8)), 9.) * .25 * (1. - dep);
        }
        col += vec3(.05, .13, .12) * exp(-abs(uv.y - H) * 70.);
        col *= 1. - .35 * dot(uv - .5, uv - .5);
        FragColor = vec4(col, 1);
      }
    );
  `;
}

/** Spruces per row for a stage this wide: one tree per ~26px, between 10 and 56. */
export function spruceCount(width: number): number {
  return Math.max(10, Math.min(56, Math.round(width / 26)));
}

/** One row of spruce silhouettes. The same seed gives the same trees, so the lake reflection matches. */
export function spruceCode(seed: number, count: number, reflection = false): string {
  const light = reflection ? '2%, 5%' : '1.5%, 4%';
  return `
    @seed: ${seed};
    @grid: ${count}x1 / 100%;
    align-self: end;
    justify-self: center;
    width: @r(150%, 330%);
    height: @r(34%, 100%);
    translate: @r(-45%, 45%) 0;
    background:
      linear-gradient(rgba(60, 220, 160, @r(.1, .3)), transparent 18%),
      hsl(@r(200, 225), @r(25%, 45%), @r(${light}));
    clip-path: @shape(path: 'M50 0 L62 40 L56 40 L72 85 L63 85 L100 135 L70 135 L96 190 L56 190 L56 200 L44 200 L44 190 L4 190 L30 135 L0 135 L37 85 L28 85 L44 40 L38 40 Z');
  `;
}

/** The ghost pointer for cards and the idle full view: a slow sweep with a gentle wave in height. */
export function ghostPath(t: number): [number, number] {
  return [0.5 + 0.38 * Math.sin(t * 0.37), 0.62 + 0.14 * Math.sin(t * 0.61 + 1)];
}

/** Next intensity in the card's cycle. */
export function nextLevel(level: Level): Level {
  return LEVELS[(LEVELS.indexOf(level) + 1) % LEVELS.length]!;
}
