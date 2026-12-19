// Night city: a rainy 3D ASCII block with a facade material shader, headlights and three eased cameras
import { textmode, type TextmodeCamera, type TextmodeShader } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { generateCity, type City } from './city.ts';
import { FACADE, FACADE_GLYPHS } from './facade-shader.ts';
import { drawScene } from './scene.ts';
import { drawRain, drawSky, makeDrops, makeStars } from './atmosphere.ts';
import { VIEWS, clampLook, defaultLook, headingOf, lerpPose, pitchOf, poseFor, type Look, type Pose, type ViewName } from './views.ts';
import { createUi } from './ui.ts';
import './style.css';

const FIRST_SEED = 417;
const EASE_SECS = 1.9;
/** Idle seconds after the reader's last input before the autopilot turns the camera again. */
const IDLE_SECS = 7;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const preview = stage.preview;
  const cellPx = (w: number): number => (preview ? 10 : Math.round(Math.min(18, Math.max(12, w / 72))));
  const basePx = (): number => stage.fontSize(cellPx(stage.size.width));
  const rainPx = (): number => Math.max(6, Math.round(basePx() * 0.62));

  const t = stage.own(textmode.create({ ...stage.size, fontSize: basePx(), plugins: [FiltersPlugin] }));
  const cityLayer = t.layers.add({ fontSize: basePx() });
  const rainLayer = t.layers.add({ fontSize: rainPx(), blendMode: t.BLEND_ADDITIVE, opacity: 0.85 });

  const cams = { aerial: cityLayer.createCamera(), rooftop: cityLayer.createCamera(), street: cityLayer.createCamera() } satisfies Record<ViewName, TextmodeCamera>;
  const live = cityLayer.createCamera();
  const looks: Record<ViewName, Look> = { aerial: defaultLook('aerial'), rooftop: defaultLook('rooftop'), street: defaultLook('street') };
  const stars = makeStars(preview ? 36 : 70);
  const drops = makeDrops();

  let shader: TextmodeShader | undefined;
  let glyphs: number[][] = [];
  let city: City = generateCity(FIRST_SEED, preview ? 8 : 12);
  let seed = FIRST_SEED;
  let view: ViewName = 'aerial';
  let hour = 0.12;
  let handHour = false;
  let rigFrame = -1;
  let lastSecs = 0;
  let dt = 0;
  let idleUntil = 0;
  let pose: Pose = poseFor('aerial', looks.aerial, city, 0, 100);
  let eased: { from: Pose; to: ViewName; start: number } | null = null;

  const newCity = (s: number): void => {
    seed = s;
    t.noiseSeed(s);
    city = generateCity(s, preview ? 8 : 12, (x, y) => t.noise(x, y));
  };

  const touchIdle = (): void => {
    idleUntil = t.secs + IDLE_SECS;
    ui?.dismissHint();
  };

  const ui = preview
    ? null
    : createUi(
        stage.root,
        stage.signal,
        {
          onView(next) {
            touchIdle();
            if (next === view) return;
            eased = { from: pose, to: next, start: t.secs };
            view = next;
            ui?.setView(next);
          },
          onRain: (on) => (on ? rainLayer.show() : rainLayer.hide()),
          onHour(v) {
            hour = v;
            handHour = true;
            touchIdle();
          },
          onReseed() {
            touchIdle();
            newCity(Math.floor(Math.random() * 9000) + 100);
            ui?.setBlock(seed);
          },
        },
        true,
      );
  ui?.setView(view);
  ui?.setBlock(seed);

  // Camera distance for the aerial view: a base that follows the grid height, widened on a narrow grid so the block still fits.
  const aerialDist = (): number => {
    const { cols, rows } = cityLayer.grid!;
    return ((rows / 2) / Math.tan((46 * Math.PI) / 360)) * 1.85 * Math.max(0.8, 52 / cols) * (preview ? 1.5 : 1);
  };

  const place = (cam: TextmodeCamera, p: Pose): void => {
    cam.setPosition(p.eye[0], p.eye[1], p.eye[2]);
    cam.lookAt(p.target[0], p.target[1], p.target[2]);
  };

  /** Runs once per frame, from whichever draw callback comes first. */
  const updateRig = (): void => {
    if (rigFrame === t.frameCount) return;
    rigFrame = t.frameCount;
    const secs = t.secs;
    dt = Math.min(0.1, Math.max(0, secs - lastSecs));
    lastSecs = secs;
    const auto = preview || secs > idleUntil;
    const look = looks[view];
    if (auto) {
      if (view === 'aerial') look.yaw += dt * 0.11;
      else look.yaw += (Math.sin(secs * 0.17) * 0.8 - look.yaw) * Math.min(1, dt * 1.2);
    }
    if (preview || (!handHour && secs > idleUntil)) {
      hour = 0.12 + 0.3 * (0.5 - 0.5 * Math.cos(secs * 0.12));
      ui?.setHour(hour);
    }
    for (const v of VIEWS) {
      clampLook(v.id, looks[v.id]);
      place(cams[v.id], poseFor(v.id, looks[v.id], city, secs, aerialDist()));
    }
    const target = poseFor(view, looks[view], city, secs, aerialDist());
    pose = target;
    if (eased) {
      const k = (secs - eased.start) / EASE_SECS;
      if (k >= 1) eased = null;
      else {
        // The destination is the camera object of the view being eased to, so it keeps moving while the ease runs.
        pose = lerpPose(eased.from, target, t.ease('inOutCubic', k));
      }
    }
  };

  t.setup(async () => {
    t.inputGrid(t.grid!);
    glyphs = FACADE_GLYPHS.map((ch) => t.font.characterMap.get(ch)!.color);
    newCity(FIRST_SEED);
    shader = await t.createMaterialShader(FACADE);
  });

  t.draw(() => {
    updateRig();
    drawSky(t, stars, headingOf(pose), pitchOf(pose), t.secs);
    t.filter('bloom', { threshold: 0.42, intensity: 1.05, radius: 5 });
    t.filter('vignette', { amount: 0.55, softness: 0.6, roundness: 0.55 });
  });

  cityLayer.draw(() => {
    updateRig();
    t.clear();
    if (!shader) return;
    const cam = eased ? live : cams[view];
    if (eased) place(live, pose);
    cityLayer.perspective(pose.fov, 0.5, 900);
    cityLayer.setCamera(cam);
    drawScene({ t, shader, glyphs, city, secs: t.secs, hour, eye: pose.eye });
  });

  rainLayer.draw(() => {
    updateRig();
    drawRain(t, drops, dt);
  });

  // Drag orbits (aerial) or looks around (the other views); the wheel and a pinch zoom; a twist spins.
  const turn = (look: Look, dx: number, dy: number): void => {
    const aerial = view === 'aerial';
    look.yaw += (aerial ? -1 : 1) * dx * 0.0062;
    look.pitch += (aerial ? 1 : -1) * dy * 0.0048;
  };
  if (!preview) {
    let last: { x: number; y: number } | null = null;
    stage.pointer(t, {
      down(p) {
        last = p;
        touchIdle();
      },
      move(p) {
        // Two fingers belong to pinch and twist, not to the drag.
        if (t.touches.length > 1 || !last) {
          last = null;
          return;
        }
        const g = t.grid!;
        turn(looks[view], (p.x - last.x) * g.cellWidth, (p.y - last.y) * g.cellHeight);
        last = p;
        touchIdle();
      },
      up() {
        last = null;
      },
    });
    t.mouseScrolled((d) => {
      // textmode leaves the wheel event to the page; without this the gallery scrolls as it zooms.
      d.originalEvent.preventDefault();
      looks[view].zoom *= Math.exp((d.delta?.y ?? 0) * 0.0012);
      touchIdle();
    });
    t.pinch((d) => {
      looks[view].zoom /= d.deltaScale || 1;
      touchIdle();
    });
    t.rotateGesture((d) => {
      looks[view].yaw += (view === 'aerial' ? -1 : 1) * d.deltaRotation * (Math.PI / 180);
      touchIdle();
    });
  }

  stage.onResize(() => {
    t.fontSize(basePx());
    cityLayer.fontSize(basePx());
    rainLayer.fontSize(rainPx());
  });

  return stage.dispose;
};

export default mount;
