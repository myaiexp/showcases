// Hanging mobile: a balanced kinetic sculpture on a Physics body; wind, grabbing and a gallery wall
import { CanvasSpace } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { dragTo, grab, hang, layoutFit, pickLeaf, release, step, type Grab, type Mobile } from './mobile.ts';
import { paletteOf, PALETTES, type PaletteId } from './palettes.ts';
import { generateRig } from './rig.ts';
import { frameOf, paintLabel, paintMobile, paintWall, type Frame } from './scene.ts';
import { createScript } from './script.ts';
import { createUi } from './ui.ts';
import './style.css';

const FADE_MS = 700;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const preview = stage.preview;
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#000', retina: true, resize: true }));
  const form = space.getForm();

  let number = 14;
  let palette = paletteOf('primaries');
  let m: Mobile | null = null;
  let frame: Frame = { outlines: [], centres: [] };
  let leaving: { m: Mobile; f: Frame; at: number } | null = null;
  let born = 0;
  let clock = 0;
  let held: Grab | null = null;

  const script = createScript();
  let user = false;
  let pressed = false;
  let last: { x: number; y: number } | null = null;
  let vx = 0;
  let vy = 0;
  let breeze = 1;

  // The size the current mobile was built for: a mobile built at one size must never be drawn at another.
  let builtW = 0;
  let builtH = 0;

  const build = (): Mobile => {
    const rig = generateRig(number * 7 + 5);
    const { width, height } = space;
    [builtW, builtH] = [width, height];
    return hang(rig, layoutFit(rig, width, height, preview), width, height);
  };

  /** A new mobile: the old one fades off the wall while the next hangs in and is nudged to life. */
  const fresh = (): void => {
    if (!m) return;
    if (held) held = null;
    leaving = { m, f: frame, at: clock };
    number++;
    m = build();
    born = clock;
    frame = frameOf(m);
    const leaf = m.ps[m.rig.leaves[number % m.rig.leaves.length]!.particle]!;
    leaf.hit(number % 2 ? 7 : -7, 0);
  };

  const choose = (id: PaletteId): void => {
    palette = paletteOf(id);
    ui?.setPalette(id);
  };

  const ui = preview ? null : createUi(stage, { fresh, palette: choose });
  ui?.setPalette(palette.id);

  space.add({
    start: () => {
      m = build();
      frame = frameOf(m);
    },
    resize: () => {
      held = null;
      m = build();
      frame = frameOf(m);
      born = clock - FADE_MS;
    },
    animate: (time, ftime) => {
      if (!m) return;
      if (space.width !== builtW || space.height !== builtH) {
        held = null;
        m = build();
        frame = frameOf(m);
        born = time - FADE_MS;
      }
      clock = time;
      const ms = Math.min(50, Math.max(1, ftime));

      // One hand drives everything: the reader's pointer, or the script until the reader touches.
      const hand = user ? { x: space.pointer.x, y: space.pointer.y, down: pressed } : script.tick(ms, { width: space.width, height: space.height, hook: m.ps[m.rig.hook]!, centres: frame.centres, reach: m.reach, strings: m.strings, scale: m.fit.sx });
      const k = 1 - Math.exp(-ms / 70);
      if (last) {
        vx += ((hand.x - last.x) / (ms / 1000) - vx) * k;
        vy += ((hand.y - last.y) / (ms / 1000) - vy) * k;
      }
      last = { x: hand.x, y: hand.y };

      if (hand.down && !held) {
        const i = pickLeaf(m, frame.centres, hand.x, hand.y);
        if (i >= 0) held = grab(m, i, hand.x, hand.y);
      }
      if (held && !hand.down) {
        release(held);
        held = null;
      }
      if (held) dragTo(m, held, hand.x, hand.y, ms);

      breeze += ((user ? 0.45 : 1) - breeze) * 0.02;
      const wind = held ? undefined : { x: hand.x, y: hand.y, vx, vy };
      step(m, ms, breeze, wind, Math.min(110, Math.max(50, Math.min(space.width, space.height) * 0.2)));
      frame = frameOf(m);

      paintWall(form, palette, space.width, space.height);
      if (leaving) {
        const a = 1 - (clock - leaving.at) / 350;
        if (a > 0) paintMobile(form, leaving.m, leaving.f, palette, a);
        else leaving = null;
      }
      paintMobile(form, m, frame, palette, Math.min(1, (clock - born) / FADE_MS));
      if (held) form.strokeOnly(palette.ink, 1.5).point(held.p, 16, 'circle');
      paintLabel(form, palette, `Mobile no. ${number}, in ${palette.label.toLowerCase()}`, preview);
    },
    action: (type) => {
      if (preview) return;
      if (type === 'down') {
        pressed = true;
        user = true;
        ui?.hush();
      } else if (type === 'move' || type === 'drag') user = true;
      else if (type === 'up' || type === 'drop' || type === 'out') pressed = false;
    },
  });

  if (!preview) {
    space.bindMouse().bindTouch();
    stage.root.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const n = Number(e.key);
        if (n >= 1 && n <= PALETTES.length) choose(PALETTES[n - 1]!.id);
        else if (e.key.toLowerCase() === 'n') fresh();
        else return;
        e.preventDefault();
      },
      { signal: stage.signal },
    );
  }
  space.play();

  // The card has no reader: it hangs a new mobile, in the next colourway, every so often.
  if (preview) {
    stage.every(26000, () => {
      choose(PALETTES[(PALETTES.findIndex((p) => p.id === palette.id) + 1) % PALETTES.length]!.id);
      fresh();
    });
  }

  return stage.dispose;
};

export default mount;
